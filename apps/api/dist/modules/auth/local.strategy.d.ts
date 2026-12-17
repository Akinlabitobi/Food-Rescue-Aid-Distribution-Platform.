import { UserService } from '../accounts/user.service';
import { OrganizationService } from '../accounts/organization.service';
declare const LocalStrategy_base: new (...args: any[]) => any;
export declare class LocalStrategy extends LocalStrategy_base {
    private userService;
    private orgService;
    constructor(userService: UserService, orgService: OrganizationService);
    validate(email: string, password: string): Promise<any>;
}
export {};
