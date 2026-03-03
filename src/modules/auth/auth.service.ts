import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common'; // Rule 16
import { UsersService } from '@modules/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '@modules/auth/dto/login.dto';
import { RegisterDto } from '@modules/auth/dto/register.dto';
import * as bcrypt from 'bcryptjs'; // Rule 15
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, 27
import { User } from '@modules/users/entities/user.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 21b, 37
import { RoleEnum } from '@common/enums/role.enum';
import { MailService } from '@modules/mail/mail.service'; // Rule 11

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>, // Rule 21b
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>, // Rule 21b
    @InjectRepository(RefreshToken) private readonly refreshTokensRepository: Repository<RefreshToken>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService, // Rule 11
  ) {}

  async validateUser(email: string, pass: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(pass, user.passwordHash))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...result } = user;
      return result as User;
    }
    return null;
  }

  async login(user: User) {
    const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24
    const accessToken = this.jwtService.sign(payload);

    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map((role: Role) => role.name), // Rule 24
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<User> {
    let user = await this.usersService.findByEmail(registerDto.email);
    if (user) {
      throw new BadRequestException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const assignedRoles: Role[] = [];
    if (registerDto.roles && registerDto.roles.length > 0) { // Rule 51
      const roles = await this.rolesRepository.find({
        where: { name: In(registerDto.roles) as any }, // Rule 17, 27
      });
      if (roles.length !== registerDto.roles.length) {
        throw new BadRequestException('One or more specified roles are invalid');
      }
      assignedRoles.push(...roles);
    } else {
      // Default to VIEWER role if no roles are provided
      const viewerRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 17, 53
      if (viewerRole) {
        assignedRoles.push(viewerRole);
      }
    }

    // Rule 21: Create user directly via repository, not usersService.create(registerDto)
    user = this.usersRepository.create({
      email: registerDto.email,
      passwordHash,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      isActive: true,
      roles: assignedRoles,
    });

    const savedUser = await this.usersRepository.save(user);

    // Send welcome email
    try {
      await this.mailService.sendWelcome(savedUser.email, savedUser.firstName ?? savedUser.email);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${savedUser.email}`, (error as Error).stack); // Rule 3
    }

    return savedUser;
  }

  async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenExpiration = this.configService.get<string>('jwt.refreshExpiration') ?? '7d'; // Rule 14b
    const expiryDays = parseInt(refreshTokenExpiration.replace('d', ''), 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    const token = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshTokenExpiration,
      },
    );

    const newRefreshToken = this.refreshTokensRepository.create({
      userId,
      token,
      expiresAt,
    });
    await this.refreshTokensRepository.save(newRefreshToken);
    return token;
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET env var is not set.');
    }

    try {
      const decoded = this.jwtService.verify(refreshToken, { secret: refreshSecret });
      const storedToken = await this.refreshTokensRepository.findOne({
        where: { token: refreshToken, userId: decoded.sub },
        relations: ['user'],
      });

      if (!storedToken || storedToken.expiresAt < new Date() || !storedToken.user) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      // Invalidate old refresh token
      await this.refreshTokensRepository.remove(storedToken);

      const user = storedToken.user;
      const payload = { email: user.email, sub: user.id, roles: user.roles.map((role: Role) => role.name) }; // Rule 24
      const newAccessToken = this.jwtService.sign(payload);
      const newRefreshToken = await this.generateRefreshToken(user.id);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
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
