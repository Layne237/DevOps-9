import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { BCRYPT_ROUNDS } from '../config';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { hashRefreshToken, TokenPair, TokenService } from './tokens/token.service';

export interface PublicUser {
  id: string;
  phone: string;
  fullName: string;
  role: string;
  town: string;
  language: string;
}

export type LoginResult = TokenPair & { user: PublicUser };

const INVALID_CREDENTIALS = {
  code: 'INVALID_CREDENTIALS',
  message: 'Phone number or password is incorrect',
};
const NOT_VERIFIED = {
  code: 'ACCOUNT_NOT_VERIFIED',
  message: 'Verify your phone number with the SMS code first',
};
const SUSPENDED = { code: 'ACCOUNT_SUSPENDED', message: 'This account is suspended' };

/** Compared against when the phone is unknown, so the response time does not reveal it. */
const DUMMY_HASH = bcrypt.hashSync('agrolink-dummy-password', BCRYPT_ROUNDS);

/** FR-A02: login, refresh-token rotation and logout. */
@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService,
  ) {}

  async login(dto: LoginDto): Promise<LoginResult> {
    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    const ok = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) throw new UnauthorizedException(INVALID_CREDENTIALS);
    if (!user.verified) throw new ForbiddenException(NOT_VERIFIED);
    if (user.status === 'SUSPENDED') throw new ForbiddenException(SUSPENDED);

    const tokens = await this.tokens.issue(user);
    return {
      ...tokens,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        town: user.town,
        language: user.language,
      },
    };
  }

  /**
   * Exchanges a refresh token for a new pair (rotation: the old one is revoked).
   * Presenting an already revoked token means it was stolen or replayed: every session of the
   * user is revoked.
   */
  async refresh(refreshToken: string): Promise<TokenPair> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashRefreshToken(refreshToken) },
      include: { user: true },
    });
    if (!row) {
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_INVALID',
        message: 'Unknown refresh token',
      });
    }
    if (row.revokedAt) await this.reuseDetected(row.userId);
    if (row.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException({
        code: 'REFRESH_TOKEN_EXPIRED',
        message: 'Refresh token expired, log in again',
      });
    }
    if (row.user.status === 'SUSPENDED') {
      await this.revokeAll(row.userId);
      throw new ForbiddenException(SUSPENDED);
    }

    // Atomic: if two requests race with the same token, only one wins; the other is a reuse.
    const revoked = await this.prisma.refreshToken.updateMany({
      where: { id: row.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (revoked.count === 0) await this.reuseDetected(row.userId);

    return this.tokens.issue(row.user);
  }

  /** Revokes the given refresh token. Idempotent: unknown or revoked tokens are ignored. */
  async logout(refreshToken: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hashRefreshToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async reuseDetected(userId: string): Promise<never> {
    await this.revokeAll(userId);
    throw new UnauthorizedException({
      code: 'REFRESH_TOKEN_REUSED',
      message: 'Refresh token already used; all sessions were closed, log in again',
    });
  }

  private async revokeAll(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
