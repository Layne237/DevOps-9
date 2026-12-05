import { Controller, Get, Param, ParseUUIDPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { CurrentUser, GatewayUser, GatewayUserGuard } from '../common/current-user';
import { ListNotificationsQuery } from './dto/list-notifications.dto';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(GatewayUserGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  /** GET /api/notifications: my notifications, newest first, with the unread count. */
  @Get()
  list(@CurrentUser() user: GatewayUser, @Query() q: ListNotificationsQuery) {
    return this.notifications.list(user.id, q.unread ?? false, q.page, q.limit);
  }

  /** PATCH /api/notifications/:id/read */
  @Patch(':id/read')
  markRead(@CurrentUser() user: GatewayUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.notifications.markRead(user.id, id);
  }
}
