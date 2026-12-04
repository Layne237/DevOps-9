import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export type UserRole = 'BUYER' | 'SELLER' | 'ADMIN';

export type CurrentUser = { id: string; role: UserRole };

const ROLES: UserRole[] = ['BUYER', 'SELLER', 'ADMIN'];

/** Reads the caller injected by the API gateway (docs/api/README.md). */
export const Actor = createParamDecorator((_data: unknown, ctx: ExecutionContext): CurrentUser => {
  const request = ctx.switchToHttp().getRequest<{ headers: Record<string, unknown> }>();
  const id = request.headers['x-user-id'];
  if (typeof id !== 'string' || id.length === 0) {
    throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Missing X-User-Id' });
  }
  const rawRole = request.headers['x-user-role'];
  const role = (typeof rawRole === 'string' ? rawRole.toUpperCase() : 'BUYER') as UserRole;
  return { id, role: ROLES.includes(role) ? role : 'BUYER' };
});
