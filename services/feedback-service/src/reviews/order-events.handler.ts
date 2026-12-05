import { Injectable, Logger } from '@nestjs/common';
import { EventEnvelope } from '../events/event-publisher';
import { FeedbackRepository } from '../feedback.repository';

/** `data` of `order.status_changed` (docs/events.md). buyerId/sellerId were added to the contract. */
export interface OrderStatusChangedData {
  orderId: string;
  from: string;
  to: string;
  buyerId?: string;
  sellerId?: string;
}

/**
 * Reacts to `order.status_changed`: when an order is delivered, its buyer may rate the seller.
 * The RabbitMQ consumer that calls this is a separate task; the logic is ready and tested.
 */
@Injectable()
export class OrderEventsHandler {
  private readonly logger = new Logger(OrderEventsHandler.name);

  constructor(private readonly repo: FeedbackRepository) {}

  /** Returns true when a rating was opened. */
  async onOrderStatusChanged(event: EventEnvelope<OrderStatusChangedData>): Promise<boolean> {
    const { orderId, to, buyerId, sellerId } = event.data;
    if (String(to).toLowerCase() !== 'delivered') return false;
    if (!buyerId || !sellerId) {
      this.logger.warn(`order ${orderId} delivered but buyerId/sellerId missing in the event`);
      return false;
    }
    await this.repo.saveRatableOrder({
      orderId,
      buyerId,
      sellerId,
      deliveredAt: new Date(event.occurredAt),
    });
    return true;
  }
}
