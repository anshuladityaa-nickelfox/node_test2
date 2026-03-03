import { Controller, Post, Get, Patch, Param, Body, UseGuards, Req, Query, DefaultValuePipe, ParseIntPipe, NotFoundException } from '@nestjs/common'; // Rule 16, 32
import { NotificationsService } from '@modules/notifications/notifications.service';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { Request as ExpressRequest } from 'express'; // Rule 9
import { Notification } from '@modules/notifications/entities/notification.entity'; // Rule 37
import { Pagination } from 'nestjs-typeorm-paginate';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('send')
  async sendNotification(@Body() sendNotificationDto: SendNotificationDto, @Req() req: ExpressRequest): Promise<Notification> { // Rule 32
    const senderId = (req.user as any).id;
    return this.notificationsService.sendNotification(sendNotificationDto, senderId);
  }

  @Get()
  async getUserNotifications(
    @Req() req: ExpressRequest, // Rule 32
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ): Promise<Pagination<Notification>> {
    const userId = (req.user as any).id;
    limit = limit > 100 ? 100 : limit; // Max limit
    return this.notificationsService.findUserNotifications(userId, { page, limit });
  }

  @Patch(':id/read')
  async markNotificationAsRead(@Param('id') id: string, @Req() req: ExpressRequest): Promise<Notification> { // Rule 32
    const userId = (req.user as any).id;
    const notification = await this.notificationsService.markAsRead(id, userId); // Rule 28
    if (!notification) {
      throw new NotFoundException(`Notification with ID "${id}" not found or not authorized`);
    }
    return notification;
  }
}
