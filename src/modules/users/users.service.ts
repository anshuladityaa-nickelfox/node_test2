import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8
import { User } from '@modules/users/entities/user.entity';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { Role } from '@modules/users/entities/role.entity';
import { RoleEnum } from '@common/enums/role.enum';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Role) private readonly rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto, passwordHash: string): Promise<User> {
    const user = this.usersRepository.create({ // Rule 7
      email: createUserDto.email,
      passwordHash: passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      isActive: true,
    });

    if (createUserDto.roles && createUserDto.roles.length > 0) { // Rule 51
      const roles = await this.rolesRepository.find({
        where: { name: In(createUserDto.roles.map((role: RoleEnum) => role as any)) }, // Rule 17, 27, 24
      });
      user.roles = roles;
    } else {
      // Assign default 'VIEWER' role if none specified
      const defaultRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 17, 53
      if (defaultRole) {
        user.roles = [defaultRole];
      } else {
        this.logger.warn('Default VIEWER role not found. User created without roles.');
      }
    }

    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({ relations: ['roles'] });
  }

  async findOne(id: string): Promise<User | null> { // Rule 6
    return this.usersRepository.findOne({ where: { id }, relations: ['roles'] });
  }

  async findByEmail(email: string): Promise<User | null> { // Rule 6
    return this.usersRepository.findOne({ where: { email }, relations: ['roles'] });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    let user: User | null = null; // Rule 33
    user = await this.usersRepository.findOne({ where: { id }, relations: ['roles'] });
    if (!user) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }

    // Rule 34: Manually assign scalar properties, handle relations separately
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive; // Rule 48

    if (updateUserDto.password) {
      user.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.roles && updateUserDto.roles.length > 0) { // Rule 51
      const newRoles = await this.rolesRepository.find({
        where: { name: In(updateUserDto.roles.map((role: RoleEnum) => role as any)) }, // Rule 17, 27, 24
      });
      user.roles = newRoles;
    } else if (updateUserDto.roles && updateUserDto.roles.length === 0) {
      user.roles = []; // Clear roles if an empty array is explicitly passed
    }

    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID "${id}" not found`);
    }
  }
}
