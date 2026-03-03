import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { MailService } from '@modules/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '@modules/users/users.service';

@Injectable()
export class NotificationListener {
  private readonly logger = new Logger(NotificationListener.name);
  private readonly isEmailEnabled: boolean;

  constructor(
    private mailService: MailService,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    this.isEmailEnabled = this.configService.get<boolean>('notification.emailEnabled') ?? false; // Rule 14b
  }

  @OnEvent('notification.created')
  async handleNotificationCreatedEvent(event: NotificationEvent) {
    this.logger.log(`Notification created for user ${event.payload.userId}: ${event.payload.message}`);

    if (this.isEmailEnabled && event.payload.sendEmail) {
      try {
        const user = await this.usersService.findOne(event.payload.userId);
        if (user) {
          await this.mailService.sendNotification(
            user.email,
            `New Notification: ${event.payload.type}`,
            event.payload.message,
          );
          this.logger.log(`Email notification sent to ${user.email}`);
        } else {
          this.logger.warn(`User with ID ${event.payload.userId} not found for email notification.`);
        }
      } catch (error) {
        this.logger.error(`Failed to send email notification for user ${event.payload.userId}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
      }
    }
  }
}
