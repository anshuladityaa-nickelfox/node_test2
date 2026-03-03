import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { MailService } from '@modules/mail/mail.service'; // Rule 11

@Injectable()
export class NotificationListener {
  private readonly logger = new Logger(NotificationListener.name);

  constructor(private readonly mailService: MailService) {}

  @OnEvent('notification.sent')
  async handleNotificationSentEvent(event: NotificationEvent) {
    const { notification, userEmail, userName, sendEmail } = event.payload;

    this.logger.log(`Notification received for user ${notification.userId}: ${notification.message}`);

    if (sendEmail) {
      try {
        await this.mailService.sendNotification(userEmail, `New Notification: ${notification.type}`, notification.message);
        this.logger.log(`Email notification sent to ${userEmail}`);
      } catch (error) {
        this.logger.error(
          `Failed to send email notification to ${userEmail}: ${(error as Error).message}`,
          (error as Error).stack,
        ); // Rule 3
      }
    }
  }
}
