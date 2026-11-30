import request from 'supertest';
import { createTestApp, TestApp } from './support/test-app';

const PHONE = '+237670000001';
const validBody = {
  phone: PHONE,
  fullName: 'Awa Ngono',
  role: 'SELLER',
  town: 'Bafoussam',
  password: 'secret123',
};

describe('Auth (e2e)', () => {
  let t: TestApp;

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

  const http = () => request(t.app.getHttpServer());

  describe('POST /auth/register', () => {
    it('201 creates an unverified user and sends an OTP', async () => {
      const res = await http().post('/auth/register').send(validBody).expect(201);

      expect(res.body).toEqual({ userId: expect.any(String), phone: PHONE, verified: false });
      const user = t.prisma.users[0];
      expect(user.passwordHash).not.toBe(validBody.password);
      expect(user.verified).toBe(false);
      expect(t.prisma.otps).toHaveLength(1);
      expect(t.prisma.otps[0].codeHash).not.toBe(t.sms.lastCode(PHONE));
    });

    it('409 when the phone is already registered', async () => {
      await http().post('/auth/register').send(validBody).expect(201);
      const res = await http().post('/auth/register').send(validBody).expect(409);
      expect(res.body.error.code).toBe('PHONE_ALREADY_REGISTERED');
    });

    it('400 on an invalid phone number', async () => {
      const res = await http()
        .post('/auth/register')
        .send({ ...validBody, phone: '670000001' })
        .expect(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.message).toContain('phone');
    });

    it('400 when someone tries to self-register as ADMIN', async () => {
      const res = await http()
        .post('/auth/register')
        .send({ ...validBody, role: 'ADMIN' })
        .expect(400);
      expect(res.body.error.message).toContain('role must be SELLER or BUYER');
      expect(t.prisma.users).toHaveLength(0);
    });

    it('400 on a short password and on unknown fields', async () => {
      await http()
        .post('/auth/register')
        .send({ ...validBody, password: 'short' })
        .expect(400);
      const res = await http()
        .post('/auth/register')
        .send({ ...validBody, verified: true })
        .expect(400);
      expect(res.body.error.message).toContain('verified should not exist');
    });
  });

  describe('POST /auth/otp/verify', () => {
    it('200 verifies the account with the code sent by SMS', async () => {
      await http().post('/auth/register').send(validBody).expect(201);
      const res = await http()
        .post('/auth/otp/verify')
        .send({ phone: PHONE, code: t.sms.lastCode(PHONE) })
        .expect(200);
      expect(res.body).toEqual({ userId: expect.any(String), phone: PHONE, verified: true });
      expect(t.prisma.users[0].verified).toBe(true);
      expect(t.prisma.otps[0].consumedAt).toBeInstanceOf(Date);
    });
  });

  describe('POST /auth/otp/resend', () => {
    it('200 sends a new code once the cooldown is over', async () => {
      await http().post('/auth/register').send(validBody).expect(201);
      t.prisma.otps[0].createdAt = new Date(Date.now() - 61_000);
      const res = await http().post('/auth/otp/resend').send({ phone: PHONE }).expect(200);
      expect(res.body).toEqual({ phone: PHONE, expiresInSeconds: 300 });
      expect(t.sms.sent).toHaveLength(2);
    });
  });
});
