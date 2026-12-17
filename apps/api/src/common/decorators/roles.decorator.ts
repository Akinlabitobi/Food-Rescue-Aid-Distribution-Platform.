import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';

export const Roles = createParamDecorator(
  (roles: string[], context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();

    if (!request.user) {
      throw new UnauthorizedException('User not authenticated');
    }

    if (roles) {
      const hasRole = roles.some(role => request.user.role === role);
      if (!hasRole) {
        return undefined; // or throw based on preference
      }
      return request.user.role;
    }

    return request.user.role;
  },
);