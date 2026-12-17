import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector.getAllAndMerge<string[]>('roles', [context.getHandler(), context.getClass()]);

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const token = authHeader.split(' ')[1];

    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET || 'super-secret-jwt-key',
      });

      request.user = {
        sub: payload.sub,
        type: payload.type,
        role: payload.role,
      };

      // If no specific roles required, auth is sufficient
      if (!requiredRoles || requiredRoles.length === 0) {
        return true;
      }

      // Check if user's role is in required roles
      if (request.user && requiredRoles.includes(request.user.role)) {
        return true;
      }

      return false;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
