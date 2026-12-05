import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

describe('Reports (FR-AD03)', () => {
  let t: TestApp;
  const user = randomUUID();

  beforeEach(async () => {
    t = await createTestApp();
  });

  afterEach(async () => {
    await t.app.close();
  });

  it('POST /reports stores the report and publishes content.reported', async () => {
    const targetId = randomUUID();
    const res = await request(t.app.getHttpServer())
      .post('/reports')
      .set('X-User-Id', user)
      .send({ targetType: 'LISTING', targetId, reason: 'Fake price' })
      .expect(201);
    expect(res.body).toMatchObject({ targetType: 'LISTING', targetId, status: 'OPEN' });
    expect(t.repo.reports).toHaveLength(1);
    expect(t.events.published[0]).toMatchObject({
      type: 'content.reported',
      data: { targetType: 'LISTING', targetId, reason: 'Fake price', reporterId: user },
    });
  });

  it('validates the body and needs the gateway identity', async () => {
    const post = (body: object, withUser = true) => {
      const r = request(t.app.getHttpServer()).post('/reports');
      return (withUser ? r.set('X-User-Id', user) : r).send(body);
    };
    await post({ targetType: 'ORDER', targetId: 'x', reason: 'bad' }).expect(400);
    await post({ targetType: 'USER', targetId: 'x', reason: 'a' }).expect(400);
    await post({ targetType: 'USER', targetId: 'x', reason: 'abusive' }, false).expect(401);
  });
});
