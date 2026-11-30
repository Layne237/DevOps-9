import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { JWT_ACCESS_TTL_SECONDS, REFRESH_TOKEN_TTL_DAYS } from '../../config';
import { PrismaService } from '../../prisma/prisma.service';

/** Claims of the access token. `role` is SELLER | BUYER | ADMIN. */
export interface JwtPayload {
  sub: string;
  role: string;
  phone: string;
}

/** The authenticated caller, attached to the request by JwtAuthGuard. */
export interface AuthUser {
  userId: string;
  role: string;
  phone: string;
}

export interface TokenPair {
  tokenType: 'Bearer';
  accessToken: string;
  /** Lifetime of the access token in seconds. */
  expiresIn: number;
  refreshToken: string;
  refreshExpiresAt: string;
}

/** Refresh tokens are 256-bit random values, so a fast SHA-256 is enough to store them safely. */
export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  /** Signs a short-lived access JWT and stores a new refresh token. */
  async issue(user: { id: string; role: string; phone: string }): Promise<TokenPair> {
    const payload: JwtPayload = { sub: user.id, role: user.role, phone: user.phone };
    const accessToken = await this.jwt.signAsync(payload, { expiresIn: JWT_ACCESS_TTL_SECONDS });

    const refreshToken = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 3600 * 1000);
    await this.prisma.refreshToken.create({
      data: { userId: user.id, tokenHash: hashRefreshToken(refreshToken), expiresAt },
    });

    return {
      tokenType: 'Bearer',
      accessToken,
      expiresIn: JWT_ACCESS_TTL_SECONDS,
      refreshToken,
      refreshExpiresAt: expiresAt.toISOString(),
    };
  }

  /** Verifies an access token; throws if it is invalid or expired. */
  async verify(token: string): Promise<AuthUser> {
    const payload = await this.jwt.verifyAsync<JwtPayload>(token);
    return { userId: payload.sub, role: payload.role, phone: payload.phone };
  }
}
