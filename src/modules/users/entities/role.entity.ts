import { Entity, Column, ManyToMany, PrimaryColumn, BeforeInsert } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RoleEnum } from '@common/enums/role.enum';
import { v4 as uuidv4 } from 'uuid'; // Import uuid

@Entity('roles')
export class Role {
  @PrimaryColumn({ type: 'text' }) // Changed from PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, isUnique: true })
  name: RoleEnum;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  @Column({ type: 'text', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'text', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToMany(() => User, (user: User) => user.roles)
  users: User[];

  @BeforeInsert()
  generateId() {
    if (!this.id) {
      this.id = uuidv4();
    }
  }
}
