import { Injectable, Logger } from '@nestjs/common';
import * as messages from '../messages';
import { Language, NotificationRepository } from '../notification.repository';
import { SmsService } from '../sms/sms.service';

/** Common envelope of every AgroLink event (docs/events.md). */
export interface EventEnvelope<T = unknown> {
  id: string;
  type: string;
  occurredAt: string;
  source: string;
  data: T;
}

export interface UserRegisteredData {
  userId: string;
  role: string;
  phone: string;
  town: string;
  language: string;
}
export interface OrderCreatedData {
  orderId: string;
  buyerId: string;
  sellerId: string;
  productId?: string;
  productName?: string;
  quantity: number;
  totalFcfa: number;
}
export interface OrderStatusChangedData {
  orderId: string;
  from: string;
  to: string;
  buyerId?: string;
  sellerId?: string;
}
export interface ReviewCreatedData {
  reviewId: string;
  sellerId: string;
  stars: number;
}

const toLanguage = (value: string | undefined): Language =>
  String(value).toUpperCase() === 'EN' ? 'EN' : 'FR';

/**
 * Turns domain events into in-app notifications and SMS.
 * The RabbitMQ consumer that calls these methods is a separate task; the logic is ready and tested.
 */
@Injectable()
export class NotificationEventsHandler {
  private readonly logger = new Logger(NotificationEventsHandler.name);

  constructor(
    private readonly repo: NotificationRepository,
    private readonly sms: SmsService,
  ) {}

  /** user.registered: remember the phone and language, then welcome the user. */
  async onUserRegistered(event: EventEnvelope<UserRegisteredData>): Promise<void> {
    const { userId, phone, language } = event.data;
    await this.repo.upsertRecipient({ userId, phone, language: toLanguage(language) });
    await this.notify(userId, 'WELCOME', messages.welcome, undefined, true);
  }

  /** order.created: tell the seller (in-app + SMS). */
  async onOrderCreated(event: EventEnvelope<OrderCreatedData>): Promise<void> {
    const d = event.data;
    await this.notify(
      d.sellerId,
      'ORDER_NEW',
      (lang) => messages.orderNew(lang, d),
      { refType: 'order', refId: d.orderId },
      true,
    );
  }

  /** order.status_changed: tell the buyer (in-app + SMS). Needs buyerId in the event. */
  async onOrderStatusChanged(event: EventEnvelope<OrderStatusChangedData>): Promise<boolean> {
    const d = event.data;
    if (!d.buyerId) {
      this.logger.warn(`order ${d.orderId} changed to ${d.to} but buyerId is missing in the event`);
      return false;
    }
    await this.notify(
      d.buyerId,
      'ORDER_STATUS',
      (lang) => messages.orderStatus(lang, d.to),
      { refType: 'order', refId: d.orderId },
      true,
    );
    return true;
  }

  /** review.created: tell the seller in the app only (no SMS, to save SMS cost). */
  async onReviewCreated(event: EventEnvelope<ReviewCreatedData>): Promise<void> {
    const d = event.data;
    await this.notify(
      d.sellerId,
      'REVIEW_RECEIVED',
      (lang) => messages.reviewReceived(lang, d.stars),
      { refType: 'review', refId: d.reviewId },
      false,
    );
  }

  private async notify(
    userId: string,
    type: string,
    build: (lang: Language) => messages.Message,
    ref: { refType: string; refId: string } | undefined,
    withSms: boolean,
  ): Promise<void> {
    const recipient = await this.repo.findRecipient(userId);
    const message = build(recipient?.language ?? 'FR');
    await this.repo.createNotification({ userId, type, ...message, ...ref });
    if (withSms && recipient) {
      await this.sms.deliver(recipient.phone, `AgroLink: ${message.body}`);
    }
  }
}
