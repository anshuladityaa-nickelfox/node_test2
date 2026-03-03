import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly mailFrom: string;

  constructor(
    private mailerService: MailerService,
    private configService: ConfigService,
  ) {
    this.mailFrom = this.configService.get<string>('MAIL_FROM') ?? '"No Reply" <no-reply@example.com>'; // Rule 14b
  }

  async sendWelcome(to: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: to,
        from: this.mailFrom,
        subject: 'Welcome to my_app8!',
        template: 'welcome',
        context: {
          name: name,
        },
      });
      this.logger.log(`Welcome email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }
  }

  async sendPasswordReset(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: to,
        from: this.mailFrom,
        subject: 'Password Reset Request for my_app8',
        template: 'password-reset',
        context: {
          name: name,
          resetLink: resetLink,
        },
      });
      this.logger.log(`Password reset email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }
  }

  async sendNotification(to: string, subject: string, message: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: to,
        from: this.mailFrom,
        subject: subject,
        html: `<p>${message}</p>`, // Simple HTML for general notifications
      });
      this.logger.log(`Notification email sent to ${to} with subject: ${subject}`);
    } catch (error) {
      this.logger.error(`Failed to send notification email to ${to}: ${(error as Error).message}`, (error as Error).stack); // Rule 3
    }
  }
}
