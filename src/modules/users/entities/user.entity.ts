import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToMany, JoinTable } from 'typeorm';
import { Role } from '@modules/users/entities/role.entity'; // Rule 4, 24

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true }) // Rule 1
  email: string;

  @Column({ name: 'password_hash' }) // Rule 1
  passwordHash: string;

  @Column({ name: 'first_name', nullable: true }) // Rule 1
  firstName: string;

  @Column({ name: 'last_name', nullable: true }) // Rule 1
  lastName: string;

  @Column({ default: true }) // Rule 1
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' }) // Rule 1
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' }) // Rule 1
  updatedAt: Date;

  @ManyToMany(() => Role, (role: Role) => role.users, { eager: true }) // Rule 4
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[]; // Rule 1
}
