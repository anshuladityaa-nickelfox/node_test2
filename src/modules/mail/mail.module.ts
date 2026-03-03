import { Module } from '@nestjs/common';
import { MailService } from '@modules/mail/mail.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('MAIL_HOST') ?? 'smtp.example.com', // Rule 14b
          port: configService.get<number>('MAIL_PORT') ?? 587, // Rule 14b
          secure: configService.get<number>('MAIL_PORT') === 465, // Use `true` for 465, `false` for other ports
          auth: {
            user: configService.get<string>('MAIL_USER') ?? 'user@example.com', // Rule 14b
            pass: configService.get<string>('MAIL_PASS') ?? 'password', // Rule 14b
          },
        },
        defaults: {
          from: configService.get<string>('MAIL_FROM') ?? '"No Reply" <no-reply@example.com>', // Rule 14b
        },
        template: {
          dir: join(__dirname, '..', '..', 'templates', 'mail'),
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService], // Rule 11: MailService is exported
})
export class MailModule {}
