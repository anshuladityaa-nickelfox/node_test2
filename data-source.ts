import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { InitialSchema1700000000000 } from './src/migrations/1700000000000-InitialSchema';

config();

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3',
  database: process.env.DATABASE_URL || './data/my_app8.db',
  synchronize: false, // Never use synchronize in production
  logging: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
  entities: [User, Role, RefreshToken, FileUpload, Notification],
  migrations: [InitialSchema1700000000000],
  migrationsRun: false, // Run migrations manually
};

export const AppDataSource = new DataSource(dataSourceOptions);
