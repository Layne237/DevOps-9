import { HttpException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SessionService } from './session.service';
import { hashRefreshToken, TokenService } from './tokens/token.service';

jest.mock('bcrypt', () => ({
  hashSync: jest.fn(() => 'hashed:dummy'),
  compare: jest.fn(async (value: string, hash: string) => hash === `hashed:${value}`),
}));

const user = {
  id: 'u-1',
  phone: '+237670000201',
  fullName: 'Awa Ngono',
  role: 'SELLER',
  town: 'Bafoussam',
  language: 'FR',
  passwordHash: 'hashed:secret123',
  verified: true,
  status: 'ACTIVE',
};
const pair = {
  tokenType: 'Bearer' as const,
  accessToken: 'jwt',
  expiresIn: 900,
  refreshToken: 'new-refresh',
  refreshExpiresAt: '2026-12-31T00:00:00.000Z',
};

async function errorOf(p: Promise<unknown>): Promise<[number, string]> {
  try {
    await p;
  } catch (e) {
    const err = e as HttpException;
    return [err.getStatus(), (err.getResponse() as { code: string }).code];
  }
  throw new Error('expected the promise to reject');
}

describe('SessionService', () => {
  let prisma: { user: Record<string, jest.Mock>; refreshToken: Record<string, jest.Mock> };
  let tokens: { issue: jest.Mock };
  let service: SessionService;

  const tokenRow = (overrides: Record<string, unknown> = {}) => ({
    id: 'rt-1',
    userId: user.id,
    tokenHash: hashRefreshToken('old-refresh'),
    expiresAt: new Date(Date.now() + 60_000),
    revokedAt: null,
    user,
    ...overrides,
  });

  beforeEach(() => {
    prisma = {
      user: { findUnique: jest.fn().mockResolvedValue(user) },
      refreshToken: {
        findUnique: jest.fn().mockResolvedValue(tokenRow()),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    };
    tokens = { issue: jest.fn().mockResolvedValue(pair) };
    service = new SessionService(
      prisma as unknown as PrismaService,
      tokens as unknown as TokenService,
    );
  });

  describe('login', () => {
    const dto = { phone: user.phone, password: 'secret123' };

    it('returns the token pair and a profile without the password hash', async () => {
      const res = await service.login(dto);
      expect(res).toEqual({
        ...pair,
        user: {
          id: 'u-1',
          phone: user.phone,
          fullName: 'Awa Ngono',
          role: 'SELLER',
          town: 'Bafoussam',
          language: 'FR',
        },
      });
      expect(tokens.issue).toHaveBeenCalledWith(user);
    });

    it('401 for a wrong password', async () => {
      expect(await errorOf(service.login({ ...dto, password: 'bad' }))).toEqual([
        401,
        'INVALID_CREDENTIALS',
      ]);
    });

    it('401 for an unknown phone (after comparing with a dummy hash)', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      expect(await errorOf(service.login(dto))).toEqual([401, 'INVALID_CREDENTIALS']);
    });

    it('403 when not verified or suspended', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...user, verified: false });
      expect(await errorOf(service.login(dto))).toEqual([403, 'ACCOUNT_NOT_VERIFIED']);
      prisma.user.findUnique.mockResolvedValue({ ...user, status: 'SUSPENDED' });
      expect(await errorOf(service.login(dto))).toEqual([403, 'ACCOUNT_SUSPENDED']);
      expect(tokens.issue).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('revokes the old token atomically and issues a new pair', async () => {
      await expect(service.refresh('old-refresh')).resolves.toEqual(pair);
      expect(prisma.refreshToken.findUnique).toHaveBeenCalledWith({
        where: { tokenHash: hashRefreshToken('old-refresh') },
        include: { user: true },
      });
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { id: 'rt-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });

    it('401 REFRESH_TOKEN_INVALID for an unknown token', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(null);
      expect(await errorOf(service.refresh('x'))).toEqual([401, 'REFRESH_TOKEN_INVALID']);
    });

    it('revokes every session when a revoked token is presented', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(tokenRow({ revokedAt: new Date() }));
      expect(await errorOf(service.refresh('old-refresh'))).toEqual([401, 'REFRESH_TOKEN_REUSED']);
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
      expect(tokens.issue).not.toHaveBeenCalled();
    });

    it('treats a lost race on rotation as a reuse', async () => {
      prisma.refreshToken.updateMany.mockResolvedValueOnce({ count: 0 });
      expect(await errorOf(service.refresh('old-refresh'))).toEqual([401, 'REFRESH_TOKEN_REUSED']);
    });

    it('401 REFRESH_TOKEN_EXPIRED', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(tokenRow({ expiresAt: new Date(0) }));
      expect(await errorOf(service.refresh('old-refresh'))).toEqual([401, 'REFRESH_TOKEN_EXPIRED']);
    });

    it('403 and revokes everything for a suspended user', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(
        tokenRow({ user: { ...user, status: 'SUSPENDED' } }),
      );
      expect(await errorOf(service.refresh('old-refresh'))).toEqual([403, 'ACCOUNT_SUSPENDED']);
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  it('logout revokes only that token', async () => {
    await service.logout('old-refresh');
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { tokenHash: hashRefreshToken('old-refresh'), revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
