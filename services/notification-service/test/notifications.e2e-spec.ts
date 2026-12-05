import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

describe('In-app notifications (FR-U02)', () => {
  let t: TestApp;
  const me = randomUUID();
  const someoneElse = randomUUID();

  const seed = async (userId: string, n: number) => {
    for (let i = 0; i < n; i++) {
      await t.repo.createNotification({
        userId,
        type: 'ORDER_STATUS',
        title: `T${i}`,
        body: `B${i}`,
      });
    }
  };

  beforeEach(async () => {
    t = await createTestApp();
  });

  afterEach(async () => {
    await t.app.close();
  });

  it('GET /notifications returns my notifications, newest first, with the unread count', async () => {
    await seed(me, 3);
    await seed(someoneElse, 2);
    const res = await request(t.app.getHttpServer())
      .get('/notifications')
      .set('X-User-Id', me)
      .expect(200);
    expect(res.body).toMatchObject({ page: 1, limit: 20, total: 3, unreadCount: 3 });
    expect(res.body.items.map((n: { title: string }) => n.title)).toEqual(['T2', 'T1', 'T0']);
    expect(res.body.items[0]).toMatchObject({ read: false, refType: null });
  });

  it('supports pagination and the unread filter', async () => {
    await seed(me, 3);
    const first = t.repo.notifications.find((n) => n.userId === me)!;
    await request(t.app.getHttpServer())
      .patch(`/notifications/${first.id}/read`)
      .set('X-User-Id', me)
      .expect(200);

    const unread = await request(t.app.getHttpServer())
      .get('/notifications')
      .query({ unread: 'true' })
      .set('X-User-Id', me)
      .expect(200);
    expect(unread.body.total).toBe(2);
    expect(unread.body.unreadCount).toBe(2);

    const page = await request(t.app.getHttpServer())
      .get('/notifications')
      .query({ page: 2, limit: 2 })
      .set('X-User-Id', me)
      .expect(200);
    expect(page.body.items).toHaveLength(1);
    await request(t.app.getHttpServer())
      .get('/notifications')
      .query({ limit: 1000 })
      .set('X-User-Id', me)
      .expect(400);
  });

  it('PATCH /notifications/:id/read marks mine as read (idempotent)', async () => {
    await seed(me, 1);
    const id = t.repo.notifications[0].id;
    const a = await request(t.app.getHttpServer())
      .patch(`/notifications/${id}/read`)
      .set('X-User-Id', me)
      .expect(200);
    expect(a.body.read).toBe(true);
    await request(t.app.getHttpServer())
      .patch(`/notifications/${id}/read`)
      .set('X-User-Id', me)
      .expect(200);
  });

  it("cannot read someone else's notification (404) or use a bad id (400)", async () => {
    await seed(someoneElse, 1);
    const id = t.repo.notifications[0].id;
    const res = await request(t.app.getHttpServer())
      .patch(`/notifications/${id}/read`)
      .set('X-User-Id', me)
      .expect(404);
    expect(res.body.error.code).toBe('NOTIFICATION_NOT_FOUND');
    await request(t.app.getHttpServer())
      .patch('/notifications/abc/read')
      .set('X-User-Id', me)
      .expect(400);
  });

  it('needs the gateway identity header (401)', async () => {
    const res = await request(t.app.getHttpServer()).get('/notifications').expect(401);
    expect(res.body.error.code).toBe('TOKEN_MISSING');
  });
});
