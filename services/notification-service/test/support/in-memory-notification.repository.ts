import { randomUUID } from 'node:crypto';
import {
  NewNotification,
  NotificationRecord,
  NotificationRepository,
  Page,
  RecipientRecord,
  SmsLogEntry,
  SupportMessageRecord,
} from '../../src/notification.repository';

/** In-memory stand-in for the database, so tests need no PostgreSQL. */
export class InMemoryNotificationRepository extends NotificationRepository {
  recipients = new Map<string, RecipientRecord>();
  notifications: NotificationRecord[] = [];
  smsLog: SmsLogEntry[] = [];
  support: SupportMessageRecord[] = [];

  async upsertRecipient(r: RecipientRecord): Promise<void> {
    this.recipients.set(r.userId, r);
  }

  async findRecipient(userId: string): Promise<RecipientRecord | null> {
    return this.recipients.get(userId) ?? null;
  }

  async createNotification(data: NewNotification): Promise<NotificationRecord> {
    const n: NotificationRecord = {
      id: randomUUID(),
      userId: data.userId,
      type: data.type,
      title: data.title,
      body: data.body,
      refType: data.refType ?? null,
      refId: data.refId ?? null,
      readAt: null,
      createdAt: new Date(Date.now() + this.notifications.length), // strictly increasing
    };
    this.notifications.push(n);
    return n;
  }

  async listNotifications(
    userId: string,
    unreadOnly: boolean,
    skip: number,
    take: number,
  ): Promise<Page<NotificationRecord>> {
    const all = this.notifications
      .filter((n) => n.userId === userId && (!unreadOnly || n.readAt === null))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items: all.slice(skip, skip + take), total: all.length };
  }

  async countUnread(userId: string): Promise<number> {
    return this.notifications.filter((n) => n.userId === userId && n.readAt === null).length;
  }

  async markRead(userId: string, id: string): Promise<NotificationRecord | null> {
    const n = this.notifications.find((x) => x.id === id && x.userId === userId);
    if (!n) return null;
    n.readAt ??= new Date();
    return n;
  }

  async logSms(entry: SmsLogEntry): Promise<void> {
    this.smsLog.push(entry);
  }

  async createSupportMessage(
    data: Pick<SupportMessageRecord, 'userId' | 'subject' | 'message'>,
  ): Promise<SupportMessageRecord> {
    const m: SupportMessageRecord = {
      ...data,
      id: randomUUID(),
      status: 'OPEN',
      createdAt: new Date(),
    };
    this.support.push(m);
    return m;
  }
}
