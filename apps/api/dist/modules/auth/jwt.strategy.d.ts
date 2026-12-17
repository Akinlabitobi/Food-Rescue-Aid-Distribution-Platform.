import { JwtService } from '@nestjs/jwt';
import { UserService } from '../accounts/user.service';
import { OrganizationService } from '../accounts/organization.service';
export interface TokenPayload {
    sub: string;
    type: 'user' | 'organization';
    role?: string;
}
export declare class JwtStrategy {
    private jwtService;
    private userService;
    private orgService;
    constructor(jwtService: JwtService, userService: UserService, orgService: OrganizationService);
    validateToken(token: string): Promise<TokenPayload>;
}
