import { Module } from '@nestjs/common';
import { AppController } from '@app/app.controller';
import { AppService } from '@app/app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from '@modules/health/health.module';
import { UsersModule } from '@modules/users/users.module';
import { AuthModule } from '@modules/auth/auth.module';
import { MailModule } from '@modules/mail/mail.module';
import { UploadsModule } from '@modules/uploads/uploads.module';
import { NotificationsModule } from '@modules/notifications/notifications.module';
import { LoggerModule } from '@common/logger/logger.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import configuration from '@app/config/configuration';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from '@common/logger/winston.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: `.env`, // Corrected: Changed envFilePath to '.env' to match the actual file name
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3', // Rule 52
        database: configService.get<string>('DATABASE_URL') ?? './data/my_app8.db',
        synchronize: false, // Never use synchronize in production
        autoLoadEntities: true,
        entities: [User, Role, RefreshToken, FileUpload, Notification],
        logging: configService.get<string>('NODE_ENV') === 'development' ? ['query', 'error'] : ['error'],
      }),
    }),
    WinstonModule.forRoot(winstonConfig), // Rule 29
    EventEmitterModule.forRoot(),
    HealthModule,
    UsersModule,
    AuthModule,
    MailModule,
    UploadsModule,
    NotificationsModule,
    LoggerModule, // Custom logger module for demonstration, WinstonModule.forRoot is for NestJS internal logging
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
