import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, GatewayUser, GatewayUserGuard } from '../common/current-user';
import { NotificationRepository } from '../notification.repository';
import { CreateSupportMessageDto } from './dto/create-support-message.dto';

@Controller('support')
@UseGuards(GatewayUserGuard)
export class SupportController {
  constructor(private readonly repo: NotificationRepository) {}

  /** POST /api/support/messages (FR-B06): the "Contact support" form of the Help screen. */
  @Post('messages')
  async create(@CurrentUser() user: GatewayUser, @Body() dto: CreateSupportMessageDto) {
    const saved = await this.repo.createSupportMessage({ userId: user.id, ...dto });
    return { id: saved.id, status: saved.status, createdAt: saved.createdAt.toISOString() };
  }
}
