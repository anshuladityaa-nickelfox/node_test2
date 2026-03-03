import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' }) // Rule 1
  userId: string;

  @Column() // Rule 1
  type: string; // e.g., 'system', 'alert', 'message'

  @Column('text') // Rule 1
  message: string;

  @Column({ name: 'is_read', default: false }) // Rule 1
  isRead: boolean;

  @CreateDateColumn({ name: 'created_at' }) // Rule 1
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' }) // Rule 1
  updatedAt: Date;

  @ManyToOne(() => User, (user: User) => user.id, { onDelete: 'CASCADE' }) // Rule 4
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
