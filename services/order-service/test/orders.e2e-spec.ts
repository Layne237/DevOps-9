import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { ORDER_EVENT_PUBLISHER, type OrderEvent } from '../src/events/order-event.publisher';
import { PrismaService } from '../src/prisma/prisma.service';
import { FakePrismaService } from './support/fake-prisma';

type Recorder = { published: OrderEvent[]; publish: (event: OrderEvent) => Promise<void> };

describe('Orders endpoints', () => {
  let app: INestApplication;
  let prisma: FakePrismaService;
  let events: Recorder;

  const buyerId = randomUUID();
  const sellerId = randomUUID();

  function payload() {
    return {
      productId: randomUUID(),
      sellerId,
      productName: 'Roma tomatoes',
      unit: 'bag',
      quantity: 3,
      unitPriceFcfa: 2500,
      fulfillment: 'PICKUP',
      pickupTown: 'Foumbot',
    };
  }

  function asBuyer(req: request.Test): request.Test {
    return req.set('X-User-Id', buyerId).set('X-User-Role', 'BUYER');
  }

  function asSeller(id = sellerId): (req: request.Test) => request.Test {
    return (req) => req.set('X-User-Id', id).set('X-User-Role', 'SELLER');
  }

  beforeAll(async () => {
    prisma = new FakePrismaService();
    events = {
      published: [],
      publish: async (event) => {
        events.published.push(event);
      },
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideProvider(ORDER_EVENT_PUBLISHER)
      .useValue(events)
      .compile();

    app = configureApp(moduleRef.createNestApplication());
    await app.init();
  });

  beforeEach(() => {
    prisma.reset();
    events.published = [];
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /orders creates an order and publishes order.created', async () => {
    const res = await asBuyer(request(app.getHttpServer()).post('/orders'))
      .send(payload())
      .expect(201);

    expect(res.body).toMatchObject({ buyerId, sellerId, totalFcfa: 7500, status: 'PENDING' });
    expect(res.body.items).toHaveLength(1);
    expect(res.body.history[0]).toMatchObject({ from: null, to: 'PENDING' });
    expect(events.published[0]).toMatchObject({
      type: 'order.created',
      data: { orderId: res.body.id, totalFcfa: 7500 },
    });
  });

  it('POST /orders requires the gateway identity headers', async () => {
    const res = await request(app.getHttpServer()).post('/orders').send(payload()).expect(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /orders rejects invalid input', async () => {
    const res = await asBuyer(request(app.getHttpServer()).post('/orders'))
      .send({ ...payload(), quantity: 0, unexpected: true })
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /orders returns the buyer view with pagination', async () => {
    await asBuyer(request(app.getHttpServer()).post('/orders')).send(payload()).expect(201);
    await asBuyer(request(app.getHttpServer()).post('/orders')).send(payload()).expect(201);

    const res = await asBuyer(request(app.getHttpServer()).get('/orders?page=1&limit=10')).expect(
      200,
    );
    expect(res.body).toMatchObject({ page: 1, limit: 10, total: 2 });
    expect(res.body.items).toHaveLength(2);
  });

  it('GET /orders filters by status and hides another seller orders', async () => {
    await asBuyer(request(app.getHttpServer()).post('/orders')).send(payload()).expect(201);

    const mine = await asSeller()(request(app.getHttpServer()).get('/orders')).expect(200);
    expect(mine.body.total).toBe(1);

    const other = await asSeller(randomUUID())(request(app.getHttpServer()).get('/orders')).expect(
      200,
    );
    expect(other.body.total).toBe(0);

    const filtered = await asSeller()(
      request(app.getHttpServer()).get('/orders?status=DELIVERED'),
    ).expect(200);
    expect(filtered.body.total).toBe(0);
  });

  it('GET /orders/:id returns the order and 404s for strangers', async () => {
    const created = await asBuyer(request(app.getHttpServer()).post('/orders'))
      .send(payload())
      .expect(201);

    await asBuyer(request(app.getHttpServer()).get(`/orders/${created.body.id}`)).expect(200);

    const res = await request(app.getHttpServer())
      .get(`/orders/${created.body.id}`)
      .set('X-User-Id', randomUUID())
      .set('X-User-Role', 'BUYER')
      .expect(404);
    expect(res.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('PATCH /orders/:id/status applies a valid transition and rejects an invalid one', async () => {
    const created = await asBuyer(request(app.getHttpServer()).post('/orders'))
      .send(payload())
      .expect(201);

    const confirmed = await asSeller()(
      request(app.getHttpServer()).patch(`/orders/${created.body.id}/status`),
    )
      .send({ status: 'CONFIRMED' })
      .expect(200);
    expect(confirmed.body.status).toBe('CONFIRMED');
    expect(events.published.at(-1)).toMatchObject({
      type: 'order.status_changed',
      data: { from: 'PENDING', to: 'CONFIRMED' },
    });

    const res = await asSeller()(
      request(app.getHttpServer()).patch(`/orders/${created.body.id}/status`),
    )
      .send({ status: 'PENDING' })
      .expect(400);
    expect(res.body.error.code).toBe('INVALID_STATUS_TRANSITION');
  });

  it('GET /orders/stats/seller returns totals and revenue', async () => {
    const created = await asBuyer(request(app.getHttpServer()).post('/orders'))
      .send(payload())
      .expect(201);
    for (const status of ['CONFIRMED', 'IN_TRANSIT', 'DELIVERED'] as const) {
      await asSeller()(request(app.getHttpServer()).patch(`/orders/${created.body.id}/status`))
        .send({ status })
        .expect(200);
    }

    const res = await asSeller()(request(app.getHttpServer()).get('/orders/stats/seller')).expect(
      200,
    );
    expect(res.body).toMatchObject({
      totalOrders: 1,
      deliveredOrders: 1,
      revenueFcfa: 7500,
    });
    expect(res.body.recentOrders).toHaveLength(1);
  });
});
