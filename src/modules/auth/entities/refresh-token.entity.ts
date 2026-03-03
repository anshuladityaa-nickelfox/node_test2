import { Entity, Column, ManyToOne, JoinColumn, PrimaryColumn, BeforeInsert } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { v4 as uuidv4 } from 'uuid'; // Import uuid

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryColumn({ type: 'text' }) // Changed from PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  userId: string;

  @Column({ type: 'text', isUnique: true })
  token: string;

  @Column({ type: 'text' })
  expiresAt: Date;

  @Column({ type: 'text', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @BeforeInsert()
  generateId() {
    if (!this.id) {
      this.id = uuidv4();
    }
  }
}
