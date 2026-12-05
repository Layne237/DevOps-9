import { randomUUID } from 'node:crypto';
import {
  EventEnvelope,
  NotificationEventsHandler,
} from '../src/events/notification-events.handler';
import * as messages from '../src/messages';
import { SmsService } from '../src/sms/sms.service';
import { InMemoryNotificationRepository } from './support/in-memory-notification.repository';
import { RecordingSmsSender } from './support/test-app';

const envelope = <T>(type: string, data: T): EventEnvelope<T> => ({
  id: randomUUID(),
  type,
  occurredAt: new Date().toISOString(),
  source: 'test',
  data,
});

describe('NotificationEventsHandler', () => {
  let repo: InMemoryNotificationRepository;
  let sender: RecordingSmsSender;
  let handler: NotificationEventsHandler;
  const seller = randomUUID();
  const buyer = randomUUID();

  beforeEach(async () => {
    repo = new InMemoryNotificationRepository();
    sender = new RecordingSmsSender();
    handler = new NotificationEventsHandler(repo, new SmsService(sender, repo));
    await repo.upsertRecipient({ userId: seller, phone: '+237670000001', language: 'FR' });
    await repo.upsertRecipient({ userId: buyer, phone: '+237670000002', language: 'EN' });
  });

  it('user.registered saves the recipient, creates a welcome notification and sends an SMS', async () => {
    const userId = randomUUID();
    await handler.onUserRegistered(
      envelope('user.registered', {
        userId,
        role: 'BUYER',
        phone: '+237680000003',
        town: 'Douala',
        language: 'en',
      }),
    );
    expect(repo.recipients.get(userId)).toEqual({ userId, phone: '+237680000003', language: 'EN' });
    expect(repo.notifications[0]).toMatchObject({
      userId,
      type: 'WELCOME',
      title: 'Welcome to AgroLink',
    });
    expect(sender.sent[0].phone).toBe('+237680000003');
  });

  it('order.created notifies the seller in French (in-app + SMS)', async () => {
    await handler.onOrderCreated(
      envelope('order.created', {
        orderId: 'o1',
        buyerId: buyer,
        sellerId: seller,
        productName: 'Tomates',
        quantity: 20,
        totalFcfa: 15000,
      }),
    );
    expect(repo.notifications[0]).toMatchObject({
      userId: seller,
      type: 'ORDER_NEW',
      refType: 'order',
      refId: 'o1',
    });
    expect(repo.notifications[0].body).toContain('20 x Tomates');
    expect(sender.sent[0]).toMatchObject({ phone: '+237670000001' });
    expect(sender.sent[0].message.startsWith('AgroLink: ')).toBe(true);
  });

  it('order.status_changed notifies the buyer in English', async () => {
    expect(
      await handler.onOrderStatusChanged(
        envelope('order.status_changed', {
          orderId: 'o1',
          from: 'new',
          to: 'delivered',
          buyerId: buyer,
        }),
      ),
    ).toBe(true);
    expect(repo.notifications[0]).toMatchObject({
      userId: buyer,
      body: 'Your order is delivered.',
    });
  });

  it('order.status_changed without buyerId is skipped', async () => {
    expect(
      await handler.onOrderStatusChanged(
        envelope('order.status_changed', { orderId: 'o1', from: 'new', to: 'accepted' }),
      ),
    ).toBe(false);
    expect(repo.notifications).toHaveLength(0);
  });

  it('review.created notifies the seller in the app only (no SMS)', async () => {
    await handler.onReviewCreated(
      envelope('review.created', { reviewId: 'r1', sellerId: seller, stars: 5 }),
    );
    expect(repo.notifications[0]).toMatchObject({
      userId: seller,
      type: 'REVIEW_RECEIVED',
      refType: 'review',
    });
    expect(sender.sent).toHaveLength(0);
  });

  it('still creates the in-app notification when the user has no known phone, and survives an SMS failure', async () => {
    const stranger = randomUUID();
    await handler.onReviewCreated(
      envelope('review.created', { reviewId: 'r2', sellerId: stranger, stars: 3 }),
    );
    expect(repo.notifications[0].userId).toBe(stranger);

    sender.failNext = true;
    await handler.onOrderCreated(
      envelope('order.created', {
        orderId: 'o2',
        buyerId: buyer,
        sellerId: seller,
        quantity: 1,
        totalFcfa: 500,
      }),
    );
    expect(repo.notifications).toHaveLength(2);
    expect(repo.smsLog[0]).toMatchObject({ status: 'FAILED' });
  });
});

describe('messages', () => {
  it('renders French and English texts and unknown statuses', () => {
    expect(messages.welcome('FR').title).toBe('Bienvenue sur AgroLink');
    expect(messages.orderStatus('FR', 'shipped').body).toBe(
      'Votre commande est en cours de livraison.',
    );
    expect(messages.orderStatus('EN', 'weird').body).toBe('Your order is weird.');
    expect(messages.reviewReceived('EN', 4).body).toBe('A buyer rated you 4/5.');
    expect(messages.orderNew('EN', { quantity: 2, totalFcfa: 2500 }).body).toContain('2 item(s)');
  });
});
