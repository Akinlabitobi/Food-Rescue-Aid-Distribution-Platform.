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
exports.OrganizationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const organization_entity_1 = require("../entities/organization.entity");
const hash_util_1 = require("../utils/hash.util");
let OrganizationService = class OrganizationService {
    constructor(orgRepo) {
        this.orgRepo = orgRepo;
    }
    async findByEmail(email) {
        return this.orgRepo.findOne({ where: { email } });
    }
    async findById(id) {
        return this.orgRepo.findOne({ where: { id }, relations: ['users'] });
    }
    async create(data) {
        const { password, ...rest } = data;
        const { hash, salt } = await (0, hash_util_1.HashPassword)(password);
        const org = this.orgRepo.create({
            ...rest,
            passwordHash: `${salt}:${hash}`,
            verificationStatus: 'UNVERIFIED',
        });
        return this.orgRepo.save(org);
    }
    async verifyOrganization(orgId, adminUserId) {
        const org = await this.findById(orgId);
        if (!org)
            throw new common_1.UnauthorizedException('Organization not found');
        org.verificationStatus = 'VERIFIED';
        org.ninaVerified = true;
        return this.orgRepo.save(org);
    }
    async updateSafetyRating(orgId, newRating) {
        const org = await this.findById(orgId);
        if (!org)
            throw new common_1.UnauthorizedException('Organization not found');
        // Simple averaging with previous rating
        const current = org.safetyRating || 5.00;
        const totalRated = (org.ratingCount || 0) + 1;
        const averaged = ((current * (totalRated - 1)) + newRating) / totalRated;
        org.safetyRating = Math.round(averaged * 100) / 100; // 2 decimal places
        org.ratingCount = totalRated;
        return this.orgRepo.save(org);
    }
};
exports.OrganizationService = OrganizationService;
exports.OrganizationService = OrganizationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(organization_entity_1.Organization)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], OrganizationService);
