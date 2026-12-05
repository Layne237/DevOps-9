import { randomUUID } from 'node:crypto';
import { buildEnvelope } from '../src/events/event-publisher';
import { OrderEventsHandler, OrderStatusChangedData } from '../src/reviews/order-events.handler';
import { InMemoryFeedbackRepository } from './support/in-memory-feedback.repository';

describe('OrderEventsHandler (order.status_changed)', () => {
  const repo = new InMemoryFeedbackRepository();
  const handler = new OrderEventsHandler(repo);
  const event = (data: OrderStatusChangedData) => buildEnvelope('order.status_changed', data);

  it('opens a rating when the order is delivered', async () => {
    const orderId = randomUUID();
    const buyerId = randomUUID();
    const sellerId = randomUUID();
    expect(
      await handler.onOrderStatusChanged(
        event({ orderId, from: 'shipped', to: 'DELIVERED', buyerId, sellerId }),
      ),
    ).toBe(true);
    expect(await repo.findRatableOrder(orderId)).toMatchObject({ buyerId, sellerId });
  });

  it('ignores other status changes', async () => {
    const orderId = randomUUID();
    expect(
      await handler.onOrderStatusChanged(
        event({ orderId, from: 'new', to: 'accepted', buyerId: 'b', sellerId: 's' }),
      ),
    ).toBe(false);
    expect(await repo.findRatableOrder(orderId)).toBeNull();
  });

  it('skips a delivered event that has no buyerId/sellerId', async () => {
    const orderId = randomUUID();
    expect(
      await handler.onOrderStatusChanged(event({ orderId, from: 'shipped', to: 'delivered' })),
    ).toBe(false);
    expect(await repo.findRatableOrder(orderId)).toBeNull();
  });
});
