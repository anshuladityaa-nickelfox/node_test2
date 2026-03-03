import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Req,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { NotificationsService } from '@modules/notifications/notifications.service';
import { SendNotificationDto } from '@modules/notifications/dto/send-notification.dto';
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@modules/auth/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { RoleEnum } from '@common/enums/role.enum';
import { Request as ExpressRequest } from 'express'; // Rule 9
import { User } from '@modules/users/entities/user.entity';
import { Notification } from '@modules/notifications/entities/notification.entity';
import { ConfigService } from '@nestjs/config';
import { Pagination } from 'nestjs-typeorm-paginate';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly configService: ConfigService,
  ) {}

  @Post('send')
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER)
  async sendNotification(@Body() sendNotificationDto: SendNotificationDto): Promise<Notification> {
    return this.notificationsService.sendNotification(sendNotificationDto);
  }

  @Get()
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER, RoleEnum.VIEWER)
  async findAll(
    @Req() req: ExpressRequest, // Rule 32
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit = 10,
  ): Promise<Pagination<Notification>> {
    const user = req.user as User;
    limit = Math.min(limit, this.configService.get<number>('pagination.maxPageSize') ?? 100); // Rule 14b
    return this.notificationsService.findAll(user.id, { page, limit });
  }

  @Patch(':id/read')
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER, RoleEnum.VIEWER)
  async markAsRead(@Param('id') id: string, @Req() req: ExpressRequest): Promise<Notification> {
    const user = req.user as User;
    return this.notificationsService.markAsRead(id, user.id);
  }

  @Get('unread-count')
  @Roles(RoleEnum.ADMIN, RoleEnum.MANAGER, RoleEnum.VIEWER)
  async getUnreadCount(@Req() req: ExpressRequest): Promise<{ count: number }> {
    const user = req.user as User;
    const count = await this.notificationsService.findUnreadCount(user.id);
    return { count };
  }
}
