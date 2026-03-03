import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' }) // Rule 1
  userId: string;

  @Column({ unique: true }) // Rule 1
  token: string;

  @Column({ name: 'expires_at' }) // Rule 1
  expiresAt: Date;

  @CreateDateColumn({ name: 'created_at' }) // Rule 1
  createdAt: Date;

  @ManyToOne(() => User, (user: User) => user.id, { onDelete: 'CASCADE' }) // Rule 4
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
