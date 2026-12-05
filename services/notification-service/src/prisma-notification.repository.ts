import { Injectable } from '@nestjs/common';
import {
  NewNotification,
  NotificationRecord,
  NotificationRepository,
  Page,
  RecipientRecord,
  SmsLogEntry,
  SupportMessageRecord,
} from './notification.repository';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class PrismaNotificationRepository extends NotificationRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async upsertRecipient(r: RecipientRecord): Promise<void> {
    await this.prisma.recipient.upsert({
      where: { userId: r.userId },
      create: r,
      update: { phone: r.phone, language: r.language },
    });
  }

  findRecipient(userId: string): Promise<RecipientRecord | null> {
    return this.prisma.recipient.findUnique({ where: { userId } });
  }

  createNotification(data: NewNotification): Promise<NotificationRecord> {
    return this.prisma.notification.create({ data });
  }

  async listNotifications(
    userId: string,
    unreadOnly: boolean,
    skip: number,
    take: number,
  ): Promise<Page<NotificationRecord>> {
    const where = unreadOnly ? { userId, readAt: null } : { userId };
    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
      this.prisma.notification.count({ where }),
    ]);
    return { items, total };
  }

  countUnread(userId: string): Promise<number> {
    return this.prisma.notification.count({ where: { userId, readAt: null } });
  }

  async markRead(userId: string, id: string): Promise<NotificationRecord | null> {
    // Only touches the row if it belongs to this user and is still unread.
    await this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
    return this.prisma.notification.findFirst({ where: { id, userId } });
  }

  async logSms(entry: SmsLogEntry): Promise<void> {
    await this.prisma.smsLog.create({ data: entry });
  }

  createSupportMessage(
    data: Pick<SupportMessageRecord, 'userId' | 'subject' | 'message'>,
  ): Promise<SupportMessageRecord> {
    return this.prisma.supportMessage.create({ data });
  }
}
