import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from '@modules/users/dto/create-user.dto';
import { UpdateUserDto } from '@modules/users/dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; // Rule 8, 27
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity'; // Rule 24, 37
import { RoleEnum } from '@common/enums/role.enum';
import { paginate, Pagination, IPaginationOptions } from 'nestjs-typeorm-paginate';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto, passwordHash: string): Promise<User> {
    const user = this.usersRepository.create({
      email: createUserDto.email,
      passwordHash,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      isActive: true,
    }); // Rule 7, 48

    if (createUserDto.roles && createUserDto.roles.length > 0) { // Rule 51
      const roles = await this.rolesRepository.find({
        where: { name: In(createUserDto.roles) as any }, // Rule 17, 27
      });
      user.roles = roles;
    } else {
      // Assign default 'VIEWER' role if none specified
      const viewerRole = await this.rolesRepository.findOne({ where: { name: RoleEnum.VIEWER as any } }); // Rule 17
      if (viewerRole) {
        user.roles = [viewerRole];
      }
    }

    return this.usersRepository.save(user);
  }

  async findAll(options: IPaginationOptions): Promise<Pagination<User>> {
    return paginate<User>(this.usersRepository, options, {
      relations: ['roles'],
    });
  }

  async findOne(id: string): Promise<User | null> { // Rule 6
    return this.usersRepository.findOne({
      where: { id },
      relations: ['roles'],
    });
  }

  async findByEmail(email: string): Promise<User | null> { // Rule 6
    return this.usersRepository.findOne({
      where: { email },
      relations: ['roles'],
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    let user = await this.usersRepository.findOne({ where: { id }, relations: ['roles'] }); // Rule 33
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Manually assign scalar properties (Rule 34)
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.firstName) user.firstName = updateUserDto.firstName;
    if (updateUserDto.lastName) user.lastName = updateUserDto.lastName;
    if (updateUserDto.isActive !== undefined) user.isActive = updateUserDto.isActive;

    // Handle roles separately (Rule 34)
    if (updateUserDto.roles && updateUserDto.roles.length > 0) { // Rule 51
      const newRoles = await this.rolesRepository.find({
        where: { name: In(updateUserDto.roles) as any }, // Rule 17, 27
      });
      user.roles = newRoles;
    } else if (updateUserDto.roles && updateUserDto.roles.length === 0) {
      user.roles = []; // Clear roles if an empty array is provided
    }

    return this.usersRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const result = await this.usersRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }
}
