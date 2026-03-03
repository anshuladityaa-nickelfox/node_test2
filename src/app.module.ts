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
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationsModule } from '@modules/notifications/notifications.module';
import { LoggerModule } from '@common/logger/logger.module';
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
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3', // Rule 13, 52
        database: configService.get<string>('DATABASE_URL') ?? './data/my_app5.db',
        entities: [User, Role, RefreshToken, FileUpload, Notification], // Rule 31
        synchronize: false, // Never use synchronize in production
        autoLoadEntities: true,
        logging: ['error'],
      }),
    }),
    WinstonModule.forRoot(winstonConfig), // Rule 23, 29, 35
    EventEmitterModule.forRoot(),
    HealthModule,
    UsersModule,
    AuthModule,
    MailModule,
    UploadsModule,
    NotificationsModule,
    LoggerModule, // Custom logger module for NestJS Logger
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
