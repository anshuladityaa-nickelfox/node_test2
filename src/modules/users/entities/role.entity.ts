import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { User } from '@modules/users/entities/user.entity'; // Rule 4
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true }) // Rule 1
  name: RoleEnum; // Rule 17

  @Column({ name: 'created_at' }) // Rule 1
  createdAt: Date;

  @Column({ name: 'updated_at' }) // Rule 1
  updatedAt: Date;

  @ManyToMany(() => User, (user: User) => user.roles) // Rule 4
  users: User[]; // Rule 1
}
