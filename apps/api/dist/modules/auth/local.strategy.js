"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_local_1 = require("passport-local");
const hash_util_1 = require("../common/utils/hash.util");
const user_service_1 = require("../accounts/user.service");
const organization_service_1 = require("../accounts/organization.service");
let LocalStrategy = class LocalStrategy extends (0, passport_1.PassportStrategy)(passport_local_1.Strategy) {
    constructor(userService, orgService) {
        super({
            usernameField: 'email',
            passwordField: 'password',
        });
        this.userService = userService;
        this.orgService = orgService;
    }
    async validate(email, password) {
        // Try user first
        const user = await this.userService.findByEmail(email);
        if (user && await (0, hash_util_1.CompareHash)(password, user.passwordHash)) {
            const { passwordHash, ...result } = user;
            return result;
        }
        // Try organization (for org admins)
        const org = await this.orgService.findByEmail(email);
        if (org && await (0, hash_util_1.CompareHash)(password, org.passwordHash)) {
            const { passwordHash, ...result } = org;
            return result;
        }
        throw new common_1.UnauthorizedException('Invalid credentials');
    }
};
exports.LocalStrategy = LocalStrategy;
exports.LocalStrategy = LocalStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        organization_service_1.OrganizationService])
], LocalStrategy);
