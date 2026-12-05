import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

/** Caller identity, set by the gateway only (docs/api/README.md). Services never verify JWTs. */
export interface GatewayUser {
  id: string;
  role: string;
  phone?: string;
}

type RequestWithUser = Request & { user?: GatewayUser };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function header(req: Request, name: string): string | undefined {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

/** Rejects requests without the `X-User-Id` header the gateway adds after checking the JWT. */
@Injectable()
export class GatewayUserGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<RequestWithUser>();
    const id = header(req, 'x-user-id');
    if (!id || !UUID.test(id)) {
      throw new UnauthorizedException({
        code: 'TOKEN_MISSING',
        message: 'Missing user identity: requests must come through the gateway',
      });
    }
    req.user = {
      id,
      role: (header(req, 'x-user-role') ?? '').toUpperCase(),
      phone: header(req, 'x-user-phone'),
    };
    return true;
  }
}

/** `@CurrentUser() user` in a controller method (use with `@UseGuards(GatewayUserGuard)`). */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest<RequestWithUser>().user as GatewayUser;
});
