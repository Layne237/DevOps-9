import * as amqp from 'amqplib';
import {
  EVENTS_EXCHANGE,
  LoggingOrderEventPublisher,
  RabbitMqOrderEventPublisher,
  toEnvelope,
  type OrderCreatedEvent,
} from '../src/events/order-event.publisher';

jest.mock('amqplib', () => ({ connect: jest.fn() }));

const connectMock = amqp.connect as unknown as jest.Mock;

const event: OrderCreatedEvent = {
  type: 'order.created',
  data: {
    orderId: 'order-1',
    buyerId: 'buyer-1',
    sellerId: 'seller-1',
    productId: 'product-1',
    quantity: 2,
    totalFcfa: 5000,
  },
};

function makeFallback() {
  return {
    publish: jest.fn(),
    publishEnvelope: jest.fn(),
  } as unknown as LoggingOrderEventPublisher;
}

function makePublisher() {
  const publish = jest.fn(
    (
      _exchange: string,
      _routingKey: string,
      _content: Buffer,
      _options: unknown,
      callback: (error: Error | null) => void,
    ) => {
      callback(null);
      return true;
    },
  );
  const channel = {
    publish,
    assertExchange: jest.fn().mockResolvedValue({}),
    close: jest.fn().mockResolvedValue(undefined),
  };
  const connection = {
    createConfirmChannel: jest.fn().mockResolvedValue(channel),
    close: jest.fn().mockResolvedValue(undefined),
    on: jest.fn(),
  };
  connectMock.mockResolvedValue(connection);
  const fallback = makeFallback();
  const publisher = new RabbitMqOrderEventPublisher(fallback);
  return { publisher, publish, channel, connection, fallback };
}

beforeEach(() => {
  connectMock.mockReset();
});

describe('toEnvelope', () => {
  it('wraps the event in the docs/events.md envelope', () => {
    expect(toEnvelope(event)).toMatchObject({
      type: 'order.created',
      source: 'order-service',
      data: event.data,
    });
    expect(toEnvelope(event).id).toEqual(expect.any(String));
    expect(toEnvelope(event).occurredAt).toEqual(expect.any(String));
  });
});

describe('RabbitMqOrderEventPublisher', () => {
  it('publishes a persistent JSON message on the topic exchange', async () => {
    const { publisher, publish, channel, fallback } = makePublisher();

    await publisher.publish(event);

    expect(channel.assertExchange).toHaveBeenCalledWith(EVENTS_EXCHANGE, 'topic', {
      durable: true,
    });
    expect(publish).toHaveBeenCalledTimes(1);

    const [exchange, routingKey, content, options] = publish.mock.calls[0];
    expect(exchange).toBe(EVENTS_EXCHANGE);
    expect(routingKey).toBe('order.created');

    const envelope = JSON.parse((content as Buffer).toString()) as Record<string, unknown>;
    expect(envelope).toMatchObject({
      type: 'order.created',
      source: 'order-service',
      data: event.data,
    });
    expect(options).toMatchObject({
      persistent: true,
      contentType: 'application/json',
      messageId: envelope.id,
      type: 'order.created',
    });
    expect(fallback.publishEnvelope).not.toHaveBeenCalled();

    await publisher.onModuleDestroy();
  });

  it('logs the envelope instead of throwing when RabbitMQ is down', async () => {
    connectMock.mockRejectedValue(new Error('broker down'));
    const fallback = makeFallback();
    const publisher = new RabbitMqOrderEventPublisher(fallback);

    await expect(publisher.publish(event)).resolves.toBeUndefined();
    expect(fallback.publishEnvelope).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'order.created', data: event.data }),
    );
  });
});
