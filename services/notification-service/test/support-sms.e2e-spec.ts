import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

describe('Support messages (FR-B06)', () => {
  let t: TestApp;
  const me = randomUUID();

  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(async () => {
    await t.app.close();
  });

  it('POST /support/messages stores my message', async () => {
    const res = await request(t.app.getHttpServer())
      .post('/support/messages')
      .set('X-User-Id', me)
      .send({ subject: 'Payment problem', message: '  The buyer never paid me after delivery.  ' })
      .expect(201);
    expect(res.body).toMatchObject({ status: 'OPEN' });
    expect(t.repo.support[0]).toMatchObject({
      userId: me,
      subject: 'Payment problem',
      message: 'The buyer never paid me after delivery.',
    });
  });

  it('validates the body and needs the gateway identity', async () => {
    const post = (body: object, withUser = true) => {
      const r = request(t.app.getHttpServer()).post('/support/messages');
      return (withUser ? r.set('X-User-Id', me) : r).send(body);
    };
    await post({ subject: 'Hi', message: 'too short' }).expect(400);
    await post({ subject: 'Valid subject' }).expect(400);
    await post({ subject: 'Valid subject', message: 'A long enough message' }, false).expect(401);
  });
});

describe('POST /internal/sms', () => {
  let t: TestApp;

  beforeEach(async () => {
    t = await createTestApp();
  });
  afterEach(async () => {
    await t.app.close();
  });

  it('sends the SMS and logs it (202)', async () => {
    await request(t.app.getHttpServer())
      .post('/internal/sms')
      .send({ phone: '+237670000001', message: 'Your code is 123456' })
      .expect(202, { status: 'SENT' });
    expect(t.sms.sent).toEqual([{ phone: '+237670000001', message: 'Your code is 123456' }]);
    expect(t.repo.smsLog[0]).toMatchObject({ status: 'SENT' });
  });

  it('returns 502 SMS_FAILED when the provider is down, and logs the failure', async () => {
    t.sms.failNext = true;
    const res = await request(t.app.getHttpServer())
      .post('/internal/sms')
      .send({ phone: '+237670000001', message: 'Hello' })
      .expect(502);
    expect(res.body.error.code).toBe('SMS_FAILED');
    expect(t.repo.smsLog[0]).toMatchObject({ status: 'FAILED', error: 'provider down' });
  });

  it('rejects a non-Cameroon phone or an empty message (400)', async () => {
    await request(t.app.getHttpServer())
      .post('/internal/sms')
      .send({ phone: '+33612345678', message: 'x' })
      .expect(400);
    await request(t.app.getHttpServer())
      .post('/internal/sms')
      .send({ phone: '+237670000001', message: '' })
      .expect(400);
  });
});
