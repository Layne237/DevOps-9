import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

const PASSWORD = 'secret123';

describe('Users (e2e)', () => {
  let t: TestApp;
  const http = () => request(t.app.getHttpServer());

  /** Registers, verifies and logs in a user; returns the user row and the auth header. */
  async function signedIn(phone = '+237670000501', role = 'SELLER') {
    await http()
      .post('/auth/register')
      .send({ phone, fullName: 'Awa Ngono', role, town: 'Bafoussam', password: PASSWORD })
      .expect(201);
    await http()
      .post('/auth/otp/verify')
      .send({ phone, code: t.sms.lastCode(phone) })
      .expect(200);
    const login = await http().post('/auth/login').send({ phone, password: PASSWORD }).expect(200);
    const user = t.prisma.users.find((u) => u.phone === phone)!;
    return { user, auth: { Authorization: `Bearer ${login.body.accessToken}` } };
  }

  beforeAll(async () => {
    t = await createTestApp();
  });

  beforeEach(() => {
    t.prisma.reset();
    t.sms.sent = [];
  });

  afterAll(async () => {
    await t.app.close();
  });

  describe('GET /users/me', () => {
    it('200 returns my profile without the password hash', async () => {
      const { user, auth } = await signedIn();
      const res = await http().get('/users/me').set(auth).expect(200);
      expect(res.body).toMatchObject({
        id: user.id,
        phone: '+237670000501',
        fullName: 'Awa Ngono',
        role: 'SELLER',
        town: 'Bafoussam',
        language: 'FR',
        verified: true,
        status: 'ACTIVE',
      });
      expect(res.body.passwordHash).toBeUndefined();
    });

    it('401 without a token', async () => {
      const res = await http().get('/users/me').expect(401);
      expect(res.body.error.code).toBe('TOKEN_MISSING');
    });

    it('403 ACCOUNT_SUSPENDED right after a suspension', async () => {
      const { user, auth } = await signedIn();
      user.status = 'SUSPENDED';
      const res = await http().get('/users/me').set(auth).expect(403);
      expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
    });
  });

  describe('PATCH /users/me', () => {
    it('200 updates fullName, town and language', async () => {
      const { user, auth } = await signedIn();
      const res = await http()
        .patch('/users/me')
        .set(auth)
        .send({ fullName: '  Awa N.  ', town: 'Dschang', language: 'en' })
        .expect(200);
      expect(res.body).toMatchObject({ fullName: 'Awa N.', town: 'Dschang', language: 'EN' });
      expect(user.town).toBe('Dschang');
    });

    it('400 when trying to change phone, role or verified', async () => {
      const { user, auth } = await signedIn();
      for (const body of [{ role: 'ADMIN' }, { phone: '+237670000999' }, { verified: false }]) {
        const res = await http().patch('/users/me').set(auth).send(body).expect(400);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
      }
      expect(user.role).toBe('SELLER');
    });

    it('400 on invalid values and on an empty body', async () => {
      const { auth } = await signedIn();
      await http().patch('/users/me').set(auth).send({ town: 'X' }).expect(400);
      await http().patch('/users/me').set(auth).send({ language: 'DE' }).expect(400);
      const empty = await http().patch('/users/me').set(auth).send({}).expect(400);
      expect(empty.body.error.code).toBe('NOTHING_TO_UPDATE');
    });

    it('401 without a token', async () => {
      await http().patch('/users/me').send({ town: 'Dschang' }).expect(401);
    });
  });

  describe('GET /users/:id', () => {
    it('200 returns the public profile of another user, without the phone', async () => {
      const seller = await signedIn('+237670000502', 'SELLER');
      const buyer = await signedIn('+237670000503', 'BUYER');
      const res = await http().get(`/users/${seller.user.id}`).set(buyer.auth).expect(200);
      expect(res.body).toEqual({
        id: seller.user.id,
        fullName: 'Awa Ngono',
        role: 'SELLER',
        town: 'Bafoussam',
        memberSince: expect.any(String),
      });
    });

    it('404 USER_NOT_FOUND for an unknown id, 400 for a non-UUID', async () => {
      const { auth } = await signedIn();
      const missing = await http()
        .get('/users/7f1f5c9e-0d4b-4a8e-9a43-3f0f2b1c9d10')
        .set(auth)
        .expect(404);
      expect(missing.body.error.code).toBe('USER_NOT_FOUND');
      const bad = await http().get('/users/not-a-uuid').set(auth).expect(400);
      expect(bad.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('401 without a token', async () => {
      await http().get('/users/7f1f5c9e-0d4b-4a8e-9a43-3f0f2b1c9d10').expect(401);
    });
  });
});
