import { Module, forwardRef } from '@nestjs/common';
import { NotificationsService } from '@modules/notifications/notifications.service';
import { NotificationsController } from '@modules/notifications/notifications.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { NotificationListener } from '@modules/notifications/listeners/notification.listener';
import { MailModule } from '@modules/mail/mail.module'; // Rule 11
import { UsersModule } from '@modules/users/users.module'; // To get user email for notifications

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    MailModule, // Rule 11
    forwardRef(() => UsersModule), // For accessing UsersService to get user details
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, NotificationListener],
  exports: [NotificationsService],
})
export class NotificationsModule {}
