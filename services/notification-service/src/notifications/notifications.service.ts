import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationRecord, NotificationRepository } from '../notification.repository';

export interface NotificationView {
  id: string;
  type: string;
  title: string;
  body: string;
  refType: string | null;
  refId: string | null;
  read: boolean;
  createdAt: string;
}

const toView = (n: NotificationRecord): NotificationView => ({
  id: n.id,
  type: n.type,
  title: n.title,
  body: n.body,
  refType: n.refType,
  refId: n.refId,
  read: n.readAt !== null,
  createdAt: n.createdAt.toISOString(),
});

@Injectable()
export class NotificationsService {
  constructor(private readonly repo: NotificationRepository) {}

  async list(userId: string, unreadOnly: boolean, page: number, limit: number) {
    const [result, unreadCount] = await Promise.all([
      this.repo.listNotifications(userId, unreadOnly, (page - 1) * limit, limit),
      this.repo.countUnread(userId),
    ]);
    return { items: result.items.map(toView), page, limit, total: result.total, unreadCount };
  }

  async markRead(userId: string, id: string): Promise<NotificationView> {
    const n = await this.repo.markRead(userId, id);
    if (!n) {
      throw new NotFoundException({
        code: 'NOTIFICATION_NOT_FOUND',
        message: 'Notification not found',
      });
    }
    return toView(n);
  }
}
