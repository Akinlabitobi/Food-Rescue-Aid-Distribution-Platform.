import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-local';
import { CompareHash } from '../common/utils/hash.util';
import { UserService } from '../accounts/user.service';
import { OrganizationService } from '../accounts/organization.service';
import { TokenPayload } from '../common/interfaces/token-payload.interface';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(
    private userService: UserService,
    private orgService: OrganizationService,
  ) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  async validate(email: string, password: string): Promise<any> {
    // Try user first
    const user = await this.userService.findByEmail(email);
    if (user && await CompareHash(password, user.passwordHash)) {
      const { passwordHash, ...result } = user;
      return result;
    }

    // Try organization (for org admins)
    const org = await this.orgService.findByEmail(email);
    if (org && await CompareHash(password, org.passwordHash)) {
      const { passwordHash, ...result } = org;
      return result;
    }

    throw new UnauthorizedException('Invalid credentials');
  }
}
