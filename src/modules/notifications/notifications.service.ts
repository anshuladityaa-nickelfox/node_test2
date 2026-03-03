import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationEvent } from '@modules/notifications/events/notification.event';
import { UsersService } from '@modules/users/users.service';
import { paginate, Pagination, IPaginationOptions } from 'nestjs-typeorm-paginate';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
    private readonly eventEmitter: EventEmitter2,
    private readonly usersService: UsersService,
  ) {}

  async sendNotification(sendNotificationDto: SendNotificationDto): Promise<Notification> {
    const { userId, type, message, sendEmail } = sendNotificationDto;

    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const notification = this.notificationsRepository.create({
      userId,
      type,
      message,
      isRead: false,
    });

    const savedNotification = await this.notificationsRepository.save(notification);

    // Dispatch event for email notification (if enabled)
    this.eventEmitter.emit(
      'notification.sent',
      new NotificationEvent({
        notification: savedNotification,
        userEmail: user.email,
        userName: user.firstName ?? user.email,
        sendEmail: sendEmail ?? false, // Rule 44
      }),
    );

    return savedNotification;
  }

  async findAll(userId: string, options: IPaginationOptions): Promise<Pagination<Notification>> {
    return paginate<Notification>(this.notificationsRepository, options, {
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.notificationsRepository.findOne({ where: { id, userId } });
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found for user ${userId}`);
    }

    notification.isRead = true;
    return this.notificationsRepository.save(notification);
  }

  async findUnreadCount(userId: string): Promise<number> {
    return this.notificationsRepository.count({ where: { userId, isRead: false } });
  }
}
