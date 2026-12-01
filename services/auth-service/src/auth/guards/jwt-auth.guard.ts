import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { AuthUser, TokenService } from '../tokens/token.service';

export type AuthenticatedRequest = Request & { user: AuthUser };

/**
 * Requires `Authorization: Bearer <access token>` and puts the caller on `req.user`.
 * Stateless: a suspension takes effect when the access token expires (refresh is refused at once).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokens: TokenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException({
        code: 'TOKEN_MISSING',
        message: 'Authorization: Bearer <token> header is required',
      });
    }
    try {
      req.user = await this.tokens.verify(token);
    } catch {
      throw new UnauthorizedException({
        code: 'TOKEN_INVALID',
        message: 'Access token is invalid or expired',
      });
    }
    return true;
  }
}
