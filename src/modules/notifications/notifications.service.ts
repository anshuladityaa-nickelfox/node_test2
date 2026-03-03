import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { IPaginationOptions, Pagination, paginate } from 'nestjs-typeorm-paginate';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private eventEmitter: EventEmitter2,
  ) {}

  async sendNotification(sendNotificationDto: SendNotificationDto, senderId: string): Promise<Notification> {
    const notification = this.notificationRepository.create({ // Rule 7
      userId: sendNotificationDto.userId,
      type: sendNotificationDto.type,
      message: sendNotificationDto.message,
      read: false,
    });

    const savedNotification = await this.notificationRepository.save(notification);

    // Dispatch event for in-app and email notifications
    this.eventEmitter.emit(
      'notification.created',
      new NotificationEvent({ // Rule 39
        notificationId: savedNotification.id,
        userId: savedNotification.userId,
        type: savedNotification.type,
        message: savedNotification.message,
        sendEmail: sendNotificationDto.sendEmail ?? false, // Rule 44
      }),
    );

    return savedNotification;
  }

  async findUserNotifications(userId: string, options: IPaginationOptions): Promise<Pagination<Notification>> {
    const queryBuilder = this.notificationRepository.createQueryBuilder('notification');
    queryBuilder
      .where('notification.userId = :userId', { userId })
      .orderBy('notification.createdAt', 'DESC');

    return paginate<Notification>(queryBuilder, options);
  }

  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({ where: { id: notificationId, userId: userId } }); // Rule 6
    if (!notification) {
      throw new Error('Notification not found or not authorized');
    }
    notification.read = true;
    return this.notificationRepository.save(notification);
  }
}
