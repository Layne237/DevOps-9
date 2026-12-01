import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedRequest } from './jwt-auth.guard';

export type RoleName = 'SELLER' | 'BUYER' | 'ADMIN';

export const ROLES_KEY = 'roles';

/**
 * Restricts a route (or controller) to some roles. Use after JwtAuthGuard:
 * `@UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN')`.
 */
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<RoleName[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles || roles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (user && roles.includes(user.role as RoleName)) return true;
    throw new ForbiddenException({
      code: 'FORBIDDEN_ROLE',
      message: `This action requires one of the roles: ${roles.join(', ')}`,
    });
  }
}
