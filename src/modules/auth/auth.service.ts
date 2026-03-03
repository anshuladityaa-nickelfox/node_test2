import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common'; // Rule 16
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '@modules/users/users.service';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs'; // Rule 15
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, 27
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37
import { RoleEnum } from '@common/enums/role.enum';
import { MailService } from '@modules/mail/mail.service'; // Rule 11

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(User) private readonly usersRepository: Repository<User>, // Rule 21b
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>, // Rule 21b
    private mailService: MailService, // Rule 11
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && user.isActive && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result as User;
    }
    return null;
  }

  async login(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24
    const accessToken = this.jwtService.sign(payload);

    const refreshToken = await this.generateRefreshToken(user.id);

    return { accessToken, refreshToken };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    let user = await this.usersService.findByEmail(registerDto.email);
    if (user) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    user = this.usersRepository.create({ // Rule 7, 21, 48
      email: registerDto.email,
      passwordHash: passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
    });

    let assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // Rule 51
      assignedRoles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles.map((role: RoleEnum) => role as any)) }, // Rule 17, 27, 24
      });
    } else {
      // Default to VIEWER role
      const viewerRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 17, 53
      if (viewerRole) {
        assignedRoles.push(viewerRole);
      } else {
        this.logger.warn('Default VIEWER role not found during registration.');
      }
    }
    user.roles = assignedRoles;

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName ?? 'New User');
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenExpiration = this.configService.get<string>('jwt.refreshExpiration') ?? '7d'; // Rule 14b
    const expiryDays = parseInt(refreshTokenExpiration.replace('d', ''), 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    const token = this.jwtService.sign({ sub: userId }, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET') ?? 'supersecretrefreshkey', // Rule 14b
      expiresIn: refreshTokenExpiration,
    });

    const newRefreshToken = this.refreshTokensRepository.create({ // Rule 7
      userId: userId,
      token: token,
      expiresAt: expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);
    return token;
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!refreshSecret) throw new Error('JWT_REFRESH_SECRET env var is not set.'); // Rule 14b

    try {
      const decoded = this.jwtService.verify(refreshToken, { secret: refreshSecret });
      const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken, userId: decoded.sub } });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      await this.refreshTokensRepository.remove(storedToken); // Invalidate old refresh token

      const user = await this.usersService.findOne(decoded.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      return this.login(user); // Generate new access and refresh tokens
    } catch (error) {
      this.logger.error(`Refresh token failed: ${(error as Error).message}`, (error as Error).stack); // Rule 3
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const storedToken = await this.refreshTokensRepository.findOne({ where: { token: refreshToken } });
    if (storedToken) {
      await this.refreshTokensRepository.remove(storedToken);
    }
  }
}
