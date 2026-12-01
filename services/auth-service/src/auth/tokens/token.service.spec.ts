import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { hashRefreshToken, TokenService } from './token.service';

describe('TokenService', () => {
  const jwt = new JwtService({ secret: 'unit-test-secret' });
  const prisma = { refreshToken: { create: jest.fn().mockResolvedValue({}) } };
  const service = new TokenService(jwt, prisma as unknown as PrismaService);
  const user = { id: 'u-1', role: 'BUYER', phone: '+237670000301' };

  it('issues a verifiable access token and stores only the refresh token hash', async () => {
    const pair = await service.issue(user);

    expect(pair).toMatchObject({ tokenType: 'Bearer', expiresIn: 900 });
    expect(pair.refreshToken).toMatch(/^[\w-]{43}$/);
    const { data } = prisma.refreshToken.create.mock.calls[0][0];
    expect(data).toEqual({
      userId: 'u-1',
      tokenHash: hashRefreshToken(pair.refreshToken),
      expiresAt: expect.any(Date),
    });
    const days = (data.expiresAt.getTime() - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(29.9);

    await expect(service.verify(pair.accessToken)).resolves.toEqual({
      userId: 'u-1',
      role: 'BUYER',
      phone: user.phone,
    });
    const claims = jwt.decode(pair.accessToken);
    expect(claims.exp - claims.iat).toBe(900);
  });

  it('rejects a token signed with another secret', async () => {
    const forged = await new JwtService({ secret: 'other' }).signAsync({ sub: 'x' });
    await expect(service.verify(forged)).rejects.toThrow();
  });

  it('hashRefreshToken is a stable SHA-256 hex digest', () => {
    expect(hashRefreshToken('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});
