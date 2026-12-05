export type Language = 'EN' | 'FR';

export interface RecipientRecord {
  userId: string;
  phone: string;
  language: Language;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  refType: string | null;
  refId: string | null;
  readAt: Date | null;
  createdAt: Date;
}

export type NewNotification = Pick<NotificationRecord, 'userId' | 'type' | 'title' | 'body'> & {
  refType?: string;
  refId?: string;
};

export interface SmsLogEntry {
  phone: string;
  message: string;
  status: 'SENT' | 'FAILED';
  error?: string;
}

export interface SupportMessageRecord {
  id: string;
  userId: string;
  subject: string;
  message: string;
  status: string;
  createdAt: Date;
}

export interface Page<T> {
  items: T[];
  total: number;
}

/**
 * Port to the database. The abstract class is the DI token: production uses
 * PrismaNotificationRepository, tests use InMemoryNotificationRepository.
 */
export abstract class NotificationRepository {
  abstract upsertRecipient(recipient: RecipientRecord): Promise<void>;
  abstract findRecipient(userId: string): Promise<RecipientRecord | null>;
  abstract createNotification(data: NewNotification): Promise<NotificationRecord>;
  abstract listNotifications(
    userId: string,
    unreadOnly: boolean,
    skip: number,
    take: number,
  ): Promise<Page<NotificationRecord>>;
  abstract countUnread(userId: string): Promise<number>;
  /** Marks the user's own notification as read; null if it does not exist or is not theirs. */
  abstract markRead(userId: string, id: string): Promise<NotificationRecord | null>;
  abstract logSms(entry: SmsLogEntry): Promise<void>;
  abstract createSupportMessage(
    data: Pick<SupportMessageRecord, 'userId' | 'subject' | 'message'>,
  ): Promise<SupportMessageRecord>;
}
