"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Roles = void 0;
const common_1 = require("@nestjs/common");
exports.Roles = (0, common_1.createParamDecorator)((roles, context) => {
    const request = context.switchToHttp().getRequest();
    if (!request.user) {
        throw new common_1.UnauthorizedException('User not authenticated');
    }
    if (roles) {
        const hasRole = roles.some(role => request.user.role === role);
        if (!hasRole) {
            return undefined; // or throw based on preference
        }
        return request.user.role;
    }
    return request.user.role;
});
