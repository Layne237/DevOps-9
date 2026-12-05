import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

const BUYER = randomUUID();
const OTHER_BUYER = randomUUID();
const SELLER = randomUUID();

describe('Reviews (FR-B05)', () => {
  let t: TestApp;
  let orderId: string;

  const as = (userId: string) => ({ 'X-User-Id': userId, 'X-User-Role': 'BUYER' });

  beforeEach(async () => {
    t = await createTestApp();
    orderId = randomUUID();
    await t.repo.saveRatableOrder({
      orderId,
      buyerId: BUYER,
      sellerId: SELLER,
      deliveredAt: new Date(),
    });
  });

  afterEach(async () => {
    await t.app.close();
  });

  it('POST /reviews creates a review for a delivered order and publishes review.created', async () => {
    const res = await request(t.app.getHttpServer())
      .post('/feedback/ratings')
      .set(as(BUYER))
      .send({ orderId, stars: 5, comment: '  Very fresh tomatoes  ' })
      .expect(201);
    expect(res.body).toMatchObject({
      orderId,
      sellerId: SELLER,
      stars: 5,
      comment: 'Very fresh tomatoes',
    });
    expect(t.events.published).toHaveLength(1);
    expect(t.events.published[0]).toMatchObject({
      type: 'review.created',
      data: { sellerId: SELLER, stars: 5 },
    });
  });

  it('rejects a second review for the same order (409 ALREADY_REVIEWED)', async () => {
    const send = () =>
      request(t.app.getHttpServer())
        .post('/feedback/ratings')
        .set(as(BUYER))
        .send({ orderId, stars: 4 });
    await send().expect(201);
    const res = await send().expect(409);
    expect(res.body.error.code).toBe('ALREADY_REVIEWED');
  });

  it('rejects a review from someone who is not the buyer (403 NOT_ORDER_BUYER)', async () => {
    const res = await request(t.app.getHttpServer())
      .post('/feedback/ratings')
      .set(as(OTHER_BUYER))
      .send({ orderId, stars: 1 })
      .expect(403);
    expect(res.body.error.code).toBe('NOT_ORDER_BUYER');
  });

  it('rejects an order that is not delivered (403 ORDER_NOT_DELIVERED)', async () => {
    const res = await request(t.app.getHttpServer())
      .post('/feedback/ratings')
      .set(as(BUYER))
      .send({ orderId: randomUUID(), stars: 3 })
      .expect(403);
    expect(res.body.error.code).toBe('ORDER_NOT_DELIVERED');
  });

  it('validates the body (stars 1-5, uuid, no extra fields)', async () => {
    const post = (body: object) =>
      request(t.app.getHttpServer()).post('/feedback/ratings').set(as(BUYER)).send(body);
    expect((await post({ orderId, stars: 0 }).expect(400)).body.error.code).toBe(
      'VALIDATION_ERROR',
    );
    await post({ orderId, stars: 6 }).expect(400);
    await post({ orderId, stars: 2.5 }).expect(400);
    await post({ orderId: 'nope', stars: 3 }).expect(400);
    await post({ orderId, stars: 3, sellerId: SELLER }).expect(400);
  });

  it('requires the gateway identity header (401 TOKEN_MISSING)', async () => {
    const res = await request(t.app.getHttpServer())
      .post('/feedback/ratings')
      .send({ orderId, stars: 5 })
      .expect(401);
    expect(res.body.error.code).toBe('TOKEN_MISSING');
  });

  it("GET /reviews lists a seller's reviews with pagination", async () => {
    for (let i = 0; i < 3; i++) {
      await t.repo.createReview({
        orderId: randomUUID(),
        buyerId: BUYER,
        sellerId: SELLER,
        stars: 4,
        comment: null,
      });
    }
    const res = await request(t.app.getHttpServer())
      .get('/reviews')
      .query({ sellerId: SELLER, page: 2, limit: 2 })
      .expect(200);
    expect(res.body).toMatchObject({ page: 2, limit: 2, total: 3 });
    expect(res.body.items).toHaveLength(1);
    await request(t.app.getHttpServer()).get('/reviews').expect(400);
    await request(t.app.getHttpServer())
      .get('/reviews')
      .query({ sellerId: SELLER, limit: 500 })
      .expect(400);
  });

  it('GET /sellers/:id/rating returns average, count and distribution', async () => {
    for (const stars of [5, 4, 4]) {
      await t.repo.createReview({
        orderId: randomUUID(),
        buyerId: BUYER,
        sellerId: SELLER,
        stars,
        comment: null,
      });
    }
    const res = await request(t.app.getHttpServer()).get(`/sellers/${SELLER}/rating`).expect(200);
    expect(res.body).toEqual({
      sellerId: SELLER,
      count: 3,
      average: 4.3,
      distribution: { '1': 0, '2': 0, '3': 0, '4': 2, '5': 1 },
    });
    const empty = await request(t.app.getHttpServer())
      .get(`/sellers/${randomUUID()}/rating`)
      .expect(200);
    expect(empty.body).toMatchObject({ count: 0, average: 0 });
    await request(t.app.getHttpServer()).get('/sellers/not-a-uuid/rating').expect(400);
  });
});
