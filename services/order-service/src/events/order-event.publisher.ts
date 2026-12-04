import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { randomUUID } from 'node:crypto';
import { RABBITMQ_URL } from '../config';
import type { OrderStatus } from '../orders/order.types';

export const ORDER_EVENT_PUBLISHER = Symbol('ORDER_EVENT_PUBLISHER');
export const EVENTS_EXCHANGE = 'agrolink.events';

export type OrderCreatedEvent = {
  type: 'order.created';
  data: {
    orderId: string;
    buyerId: string;
    sellerId: string;
    productId: string;
    quantity: number;
    totalFcfa: number;
  };
};

export type OrderStatusChangedEvent = {
  type: 'order.status_changed';
  data: { orderId: string; from: OrderStatus; to: OrderStatus };
};

export type OrderEvent = OrderCreatedEvent | OrderStatusChangedEvent;

export type OrderEventEnvelope = {
  id: string;
  type: OrderEvent['type'];
  occurredAt: string;
  source: 'order-service';
  data: OrderEvent['data'];
};

export interface OrderEventPublisher {
  publish(event: OrderEvent): Promise<void>;
}

/** Builds the envelope defined in docs/events.md. */
export function toEnvelope(event: OrderEvent): OrderEventEnvelope {
  return {
    id: randomUUID(),
    type: event.type,
    occurredAt: new Date().toISOString(),
    source: 'order-service',
    data: event.data,
  };
}

@Injectable()
export class LoggingOrderEventPublisher implements OrderEventPublisher {
  private readonly logger = new Logger(LoggingOrderEventPublisher.name);

  async publish(event: OrderEvent): Promise<void> {
    this.publishEnvelope(toEnvelope(event));
  }

  publishEnvelope(envelope: OrderEventEnvelope): void {
    this.logger.log(JSON.stringify(envelope));
  }
}

/**
 * Publishes order events to the `agrolink.events` topic exchange.
 * Falls back to logging the envelope if RabbitMQ is unreachable, so placing
 * an order never fails because of the broker.
 */
@Injectable()
export class RabbitMqOrderEventPublisher implements OrderEventPublisher, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMqOrderEventPublisher.name);
  private connection?: amqp.ChannelModel;
  private channel?: amqp.ConfirmChannel;
  private connecting?: Promise<void>;

  constructor(private readonly fallback: LoggingOrderEventPublisher) {}

  async publish(event: OrderEvent): Promise<void> {
    const envelope = toEnvelope(event);

    try {
      const channel = await this.getChannel();
      await new Promise<void>((resolve, reject) => {
        channel.publish(
          EVENTS_EXCHANGE,
          event.type,
          Buffer.from(JSON.stringify(envelope)),
          {
            persistent: true,
            contentType: 'application/json',
            messageId: envelope.id,
            type: event.type,
          },
          (error) => (error ? reject(error) : resolve()),
        );
      });
    } catch (error) {
      this.logger.warn(
        `RabbitMQ publish of ${event.type} failed, logging it instead: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      await this.reset();
      this.fallback.publishEnvelope(envelope);
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.reset();
  }

  private async getChannel(): Promise<amqp.ConfirmChannel> {
    if (this.channel) return this.channel;

    if (!this.connecting) {
      this.connecting = this.connect();
    }

    try {
      await this.connecting;
    } finally {
      this.connecting = undefined;
    }

    if (!this.channel) {
      throw new Error('RabbitMQ channel is not available');
    }
    return this.channel;
  }

  private async connect(): Promise<void> {
    const connection = await amqp.connect(RABBITMQ_URL);
    connection.on('error', (error) => {
      this.logger.warn(
        `RabbitMQ connection error: ${error instanceof Error ? error.message : String(error)}`,
      );
    });
    connection.on('close', () => {
      this.channel = undefined;
      this.connection = undefined;
    });

    const channel = await connection.createConfirmChannel();
    await channel.assertExchange(EVENTS_EXCHANGE, 'topic', { durable: true });

    this.connection = connection;
    this.channel = channel;
    this.logger.log(`Connected to RabbitMQ exchange ${EVENTS_EXCHANGE}`);
  }

  private async reset(): Promise<void> {
    const channel = this.channel;
    const connection = this.connection;
    this.channel = undefined;
    this.connection = undefined;

    await channel?.close().catch(() => undefined);
    await connection?.close().catch(() => undefined);
  }
}
