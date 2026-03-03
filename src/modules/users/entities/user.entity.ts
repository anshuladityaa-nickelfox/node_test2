import { Entity, Column, ManyToMany, JoinTable, PrimaryColumn, BeforeInsert } from 'typeorm';
import { Role } from '@modules/users/entities/role.entity';
import { v4 as uuidv4 } from 'uuid'; // Import uuid

@Entity('users')
export class User {
  @PrimaryColumn({ type: 'text' }) // Changed from PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, isUnique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  passwordHash: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  firstName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  lastName: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'text', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'text', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToMany(() => Role, (role: Role) => role.users, { eager: true })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'userId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'roleId', referencedColumnName: 'id' },
  })
  roles: Role[];

  @BeforeInsert()
  generateId() {
    if (!this.id) {
      this.id = uuidv4();
    }
  }
}
