import { Controller, Get, Module, UseGuards } from '@nestjs/common';
import request from 'supertest';
import { AuthModule } from '../src/auth/auth.module';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard';
import { Roles, RolesGuard } from '../src/auth/guards/roles.guard';
import { createTestApp, TestApp } from './support/test-app';

/** Test-only route showing how other modules protect endpoints by role. */
@Controller('probe')
class ProbeController {
  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  admin() {
    return { ok: true };
  }

  @Get('sellers')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SELLER', 'ADMIN')
  sellers() {
    return { ok: true };
  }
}

@Module({ imports: [AuthModule], controllers: [ProbeController] })
class ProbeModule {}

const PHONE = '+237670000101';
const PASSWORD = 'secret123';

describe('Sessions (e2e)', () => {
  let t: TestApp;
  const http = () => request(t.app.getHttpServer());

  /** Registers and verifies a user through the real endpoints. */
  async function verifiedUser(role = 'SELLER', phone = PHONE) {
    await http()
      .post('/auth/register')
      .send({ phone, fullName: 'Awa Ngono', role, town: 'Bafoussam', password: PASSWORD })
      .expect(201);
    await http()
      .post('/auth/otp/verify')
      .send({ phone, code: t.sms.lastCode(phone) })
      .expect(200);
    return t.prisma.users.find((u) => u.phone === phone)!;
  }

  async function login(phone = PHONE) {
    const res = await http().post('/auth/login').send({ phone, password: PASSWORD }).expect(200);
    return res.body;
  }

  beforeAll(async () => {
    t = await createTestApp([ProbeModule]);
  });

  beforeEach(() => {
    t.prisma.reset();
    t.sms.sent = [];
  });

  afterAll(async () => {
    await t.app.close();
  });

  describe('POST /auth/login', () => {
    it('200 returns tokens and the public profile', async () => {
      await verifiedUser();
      const body = await login();

      expect(body).toMatchObject({
        tokenType: 'Bearer',
        accessToken: expect.stringMatching(/^[\w-]+\.[\w-]+\.[\w-]+$/),
        expiresIn: 900,
        refreshToken: expect.any(String),
        user: { phone: PHONE, role: 'SELLER', town: 'Bafoussam', language: 'FR' },
      });
      expect(body.user.passwordHash).toBeUndefined();
      expect(t.prisma.refreshTokens[0].tokenHash).not.toBe(body.refreshToken);
    });

    it('401 INVALID_CREDENTIALS on a wrong password or unknown phone', async () => {
      await verifiedUser();
      const wrong = await http()
        .post('/auth/login')
        .send({ phone: PHONE, password: 'nope-nope' })
        .expect(401);
      expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
      const unknown = await http()
        .post('/auth/login')
        .send({ phone: '+237699999999', password: PASSWORD })
        .expect(401);
      expect(unknown.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('403 ACCOUNT_NOT_VERIFIED before the OTP is confirmed', async () => {
      await http()
        .post('/auth/register')
        .send({
          phone: PHONE,
          fullName: 'Awa',
          role: 'BUYER',
          town: 'Buea',
          password: PASSWORD,
        })
        .expect(201);
      const res = await http()
        .post('/auth/login')
        .send({ phone: PHONE, password: PASSWORD })
        .expect(403);
      expect(res.body.error.code).toBe('ACCOUNT_NOT_VERIFIED');
    });

    it('403 ACCOUNT_SUSPENDED for a suspended user', async () => {
      const user = await verifiedUser();
      user.status = 'SUSPENDED';
      const res = await http()
        .post('/auth/login')
        .send({ phone: PHONE, password: PASSWORD })
        .expect(403);
      expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
    });
  });

  describe('POST /auth/refresh', () => {
    it('200 rotates the refresh token', async () => {
      await verifiedUser();
      const first = await login();
      const res = await http()
        .post('/auth/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(200);

      expect(res.body.refreshToken).not.toBe(first.refreshToken);
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(t.prisma.refreshTokens[0].revokedAt).toBeInstanceOf(Date);
    });

    it('401 REFRESH_TOKEN_REUSED and closes every session when an old token is replayed', async () => {
      await verifiedUser();
      const first = await login();
      const second = await http()
        .post('/auth/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(200);

      const replay = await http()
        .post('/auth/refresh')
        .send({ refreshToken: first.refreshToken })
        .expect(401);
      expect(replay.body.error.code).toBe('REFRESH_TOKEN_REUSED');
      // The legitimate newer token is revoked too.
      await http()
        .post('/auth/refresh')
        .send({ refreshToken: second.body.refreshToken })
        .expect(401);
    });

    it('401 REFRESH_TOKEN_INVALID / EXPIRED', async () => {
      await verifiedUser();
      const res = await http()
        .post('/auth/refresh')
        .send({ refreshToken: 'x'.repeat(43) })
        .expect(401);
      expect(res.body.error.code).toBe('REFRESH_TOKEN_INVALID');

      const { refreshToken } = await login();
      t.prisma.refreshTokens[0].expiresAt = new Date(Date.now() - 1000);
      const expired = await http().post('/auth/refresh').send({ refreshToken }).expect(401);
      expect(expired.body.error.code).toBe('REFRESH_TOKEN_EXPIRED');
    });

    it('403 ACCOUNT_SUSPENDED once the user is suspended', async () => {
      const user = await verifiedUser();
      const { refreshToken } = await login();
      user.status = 'SUSPENDED';
      const res = await http().post('/auth/refresh').send({ refreshToken }).expect(403);
      expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
    });
  });

  describe('POST /auth/logout', () => {
    it('204 revokes the refresh token (and is idempotent)', async () => {
      await verifiedUser();
      const { refreshToken } = await login();
      await http().post('/auth/logout').send({ refreshToken }).expect(204);
      await http().post('/auth/logout').send({ refreshToken }).expect(204);
      const res = await http().post('/auth/refresh').send({ refreshToken }).expect(401);
      expect(res.body.error.code).toBe('REFRESH_TOKEN_REUSED');
    });
  });

  describe('GET /auth/verify (gateway auth_request)', () => {
    it('200 with X-User-* headers for a valid token', async () => {
      const user = await verifiedUser();
      const { accessToken } = await login();
      const res = await http()
        .get('/auth/verify')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
      expect(res.body).toEqual({ userId: user.id, role: 'SELLER', phone: PHONE });
      expect(res.headers['x-user-id']).toBe(user.id);
      expect(res.headers['x-user-role']).toBe('SELLER');
    });

    it('401 TOKEN_MISSING / TOKEN_INVALID', async () => {
      const missing = await http().get('/auth/verify').expect(401);
      expect(missing.body.error.code).toBe('TOKEN_MISSING');
      const invalid = await http()
        .get('/auth/verify')
        .set('Authorization', 'Bearer not.a.jwt')
        .expect(401);
      expect(invalid.body.error.code).toBe('TOKEN_INVALID');
      expect(invalid.headers['x-error-code']).toBe('TOKEN_INVALID');
    });

    it('403 ACCOUNT_SUSPENDED on the next request after a suspension (token still unexpired)', async () => {
      const user = await verifiedUser();
      const { accessToken } = await login();
      const auth = { Authorization: `Bearer ${accessToken}` };
      await http().get('/auth/verify').set(auth).expect(200);

      user.status = 'SUSPENDED';
      const res = await http().get('/auth/verify').set(auth).expect(403);
      expect(res.body.error.code).toBe('ACCOUNT_SUSPENDED');
      expect(res.headers['x-error-code']).toBe('ACCOUNT_SUSPENDED');
      expect(res.headers['x-user-id']).toBeUndefined();

      user.status = 'ACTIVE';
      await http().get('/auth/verify').set(auth).expect(200);
    });

    it('403 ACCOUNT_NOT_VERIFIED if the account is no longer verified', async () => {
      const user = await verifiedUser();
      const { accessToken } = await login();
      user.verified = false;
      const res = await http()
        .get('/auth/verify')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(403);
      expect(res.body.error.code).toBe('ACCOUNT_NOT_VERIFIED');
    });

    it('401 TOKEN_INVALID when the user no longer exists', async () => {
      await verifiedUser();
      const { accessToken } = await login();
      t.prisma.users = [];
      const res = await http()
        .get('/auth/verify')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);
      expect(res.body.error.code).toBe('TOKEN_INVALID');
    });

    it('uses the current role from the database, not the one in the token', async () => {
      const user = await verifiedUser('SELLER');
      const { accessToken } = await login();
      user.role = 'ADMIN';
      const res = await http()
        .get('/auth/verify')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);
      expect(res.headers['x-user-role']).toBe('ADMIN');
    });
  });

  describe('RolesGuard', () => {
    it('403 FORBIDDEN_ROLE when the role is not allowed, 200 when it is', async () => {
      await verifiedUser('SELLER');
      const { accessToken } = await login();
      const auth = { Authorization: `Bearer ${accessToken}` };

      const res = await http().get('/probe/admin').set(auth).expect(403);
      expect(res.body.error.code).toBe('FORBIDDEN_ROLE');
      await http().get('/probe/sellers').set(auth).expect(200);
    });

    it('401 before checking roles when there is no token', async () => {
      await http().get('/probe/admin').expect(401);
    });
  });
});
