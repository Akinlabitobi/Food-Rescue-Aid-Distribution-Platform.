import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ExtractJwt } from 'jwt-strategy';
import { UserService } from '../accounts/user.service';
import { OrganizationService } from '../accounts/organization.service';

export interface TokenPayload {
  sub: string;  // user or org id
  type: 'user' | 'organization';
  role?: string;
}

@Injectable()
export class JwtStrategy {
  constructor(
    private jwtService: JwtService,
    private userService: UserService,
    private orgService: OrganizationService,
  ) {}

  async validateToken(token: string): Promise<TokenPayload> {
    const payload = this.jwtService.verify<TokenPayload>(token);
    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    // Validate the user or org still exists and is active
    if (payload.type === 'user') {
      const user = await this.userService.findById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }
      return { sub: payload.sub, type: 'user', role: user.role };
    }

    if (payload.type === 'organization') {
      const org = await this.orgService.findById(payload.sub);
      if (!org || org.verificationStatus !== 'VERIFIED') {
        throw new UnauthorizedException('Organization not found or not verified');
      }
      return { sub: payload.sub, type: 'organization', role: 'admin' };
    }

    throw new UnauthorizedException('Unknown token type');
  }
}
