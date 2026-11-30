import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SERVICE_NAME } from '../../config';

/** Common envelope for every AgroLink event (docs/events.md). */
export interface EventEnvelope<T = unknown> {
  id: string;
  type: string;
  occurredAt: string;
  source: string;
  data: T;
}

/** `data` of `user.registered` (docs/events.md). */
export interface UserRegisteredData {
  userId: string;
  role: string;
  phone: string;
  town: string;
  language: string;
}

/**
 * Port for publishing domain events. Abstract class = DI token.
 * TODO(FR-A01): replace LoggingEventPublisher with a RabbitMQ publisher on the
 * `agrolink.events` topic exchange (routing key = event type). Not implemented yet on purpose.
 */
export abstract class EventPublisher {
  abstract publish<T>(type: string, data: T): Promise<EventEnvelope<T>>;
}

export function buildEnvelope<T>(type: string, data: T): EventEnvelope<T> {
  return {
    id: randomUUID(),
    type,
    occurredAt: new Date().toISOString(),
    source: SERVICE_NAME,
    data,
  };
}

/** Stub: logs the event envelope instead of sending it to RabbitMQ. */
@Injectable()
export class LoggingEventPublisher extends EventPublisher {
  private readonly logger = new Logger('EventPublisher');

  async publish<T>(type: string, data: T): Promise<EventEnvelope<T>> {
    const envelope = buildEnvelope(type, data);
    this.logger.log(`event ${JSON.stringify(envelope)}`);
    return envelope;
  }
}
