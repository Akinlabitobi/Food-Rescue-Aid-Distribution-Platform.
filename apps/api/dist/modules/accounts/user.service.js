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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./user.entity");
const hash_util_1 = require("../utils/hash.util");
let UserService = class UserService {
    constructor(userRepo) {
        this.userRepo = userRepo;
    }
    async findByEmail(email) {
        return this.userRepo.findOne({ where: { email }, relations: ['organization'] });
    }
    async findById(id) {
        return this.userRepo.findOne({ where: { id }, relations: ['organization'] });
    }
    async create(data) {
        const { password, ...rest } = data;
        const { hash, salt } = await (0, hash_util_1.HashPassword)(password);
        const user = this.userRepo.create({
            ...rest,
            passwordHash: `${salt}:${hash}`,
            role: role || 'member',
        });
        return this.userRepo.save(user);
    }
    async updatePassword(userId, newPassword) {
        const user = await this.findById(userId);
        if (!user)
            throw new common_1.UnauthorizedException('User not found');
        const { hash, salt } = await (0, hash_util_1.HashPassword)(newPassword);
        user.passwordHash = `${salt}:${hash}`;
        return this.userRepo.save(user);
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UserService);
