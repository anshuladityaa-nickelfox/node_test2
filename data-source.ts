import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { InitialSchema1700000000000 } from './src/migrations/1700000000000-InitialSchema';

dotenv.config();

const configService = new ConfigService();

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3', // Rule 13, 52
  database: configService.get<string>('DATABASE_URL') ?? './data/my_app5.db',
  entities: [User, Role, RefreshToken, FileUpload, Notification], // Rule 31
  migrations: [InitialSchema1700000000000],
  synchronize: false, // Never use synchronize in production
  logging: ['query', 'error'],
};

export const AppDataSource = new DataSource(dataSourceOptions);
