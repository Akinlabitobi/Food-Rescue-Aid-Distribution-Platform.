import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector.getAllAndMerge<string[]>('roles', [context.getHandler(), context.getClass()]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No role restriction
    }

    const request = context.switchToHttp().getRequest();

    if (!request.user) {
      throw new UnauthorizedException('User not authenticated');
    }

    const userRole = request.user.role;

    // Check if user's role matches required roles
    const hasRequiredRole = requiredRoles.some((role: string) => role === userRole);

    if (!hasRequiredRole) {
      throw new ForbiddenException(`Role '${userRole}' does not have access. Required: ${requiredRoles.join(', ')}`);
    }

    return true;
  }
}
