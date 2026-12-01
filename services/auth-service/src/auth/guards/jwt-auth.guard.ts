import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUser, TokenService } from '../tokens/token.service';

export type AuthenticatedRequest = Request & { user: AuthUser };

const TOKEN_INVALID = { code: 'TOKEN_INVALID', message: 'Access token is invalid or expired' };

/**
 * Requires `Authorization: Bearer <access token>` and puts the caller on `req.user`.
 * Besides the signature, it checks the user's current state (primary-key lookup), so a
 * suspension takes effect on the very next request instead of when the token expires.
 * The role on `req.user` comes from the database, so a role change also applies at once.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly tokens: TokenService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException({
        code: 'TOKEN_MISSING',
        message: 'Authorization: Bearer <token> header is required',
      });
    }

    let claims: AuthUser;
    try {
      claims = await this.tokens.verify(token);
    } catch {
      throw new UnauthorizedException(TOKEN_INVALID);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: claims.userId },
      select: { role: true, status: true, verified: true },
    });
    if (!user) throw new UnauthorizedException(TOKEN_INVALID);
    if (user.status === 'SUSPENDED') {
      throw new ForbiddenException({
        code: 'ACCOUNT_SUSPENDED',
        message: 'This account is suspended',
      });
    }
    if (!user.verified) {
      throw new ForbiddenException({
        code: 'ACCOUNT_NOT_VERIFIED',
        message: 'Verify your phone number with the SMS code first',
      });
    }

    req.user = { ...claims, role: user.role };
    return true;
  }
}
