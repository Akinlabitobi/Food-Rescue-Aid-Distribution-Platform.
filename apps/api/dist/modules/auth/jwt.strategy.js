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
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const user_service_1 = require("../accounts/user.service");
const organization_service_1 = require("../accounts/organization.service");
let JwtStrategy = class JwtStrategy {
    constructor(jwtService, userService, orgService) {
        this.jwtService = jwtService;
        this.userService = userService;
        this.orgService = orgService;
    }
    async validateToken(token) {
        const payload = this.jwtService.verify(token);
        if (!payload) {
            throw new common_1.UnauthorizedException('Invalid token');
        }
        // Validate the user or org still exists and is active
        if (payload.type === 'user') {
            const user = await this.userService.findById(payload.sub);
            if (!user || !user.isActive) {
                throw new common_1.UnauthorizedException('User not found or inactive');
            }
            return { sub: payload.sub, type: 'user', role: user.role };
        }
        if (payload.type === 'organization') {
            const org = await this.orgService.findById(payload.sub);
            if (!org || org.verificationStatus !== 'VERIFIED') {
                throw new common_1.UnauthorizedException('Organization not found or not verified');
            }
            return { sub: payload.sub, type: 'organization', role: 'admin' };
        }
        throw new common_1.UnauthorizedException('Unknown token type');
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        user_service_1.UserService,
        organization_service_1.OrganizationService])
], JwtStrategy);
