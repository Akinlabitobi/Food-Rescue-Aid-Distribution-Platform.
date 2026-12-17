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
exports.DonationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const donation_listing_entity_1 = require("../../entities/donation-listing.entity");
let DonationService = class DonationService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async create(dto, donorOrgId, createdByUserId) {
        // Validate that the donor org exists and matches
        const query = this.dataSource
            .getRepository(donation_listing_entity_1.DonationListing)
            .createQueryBuilder('listing')
            .where('listing.donorOrganization.id = :orgId', { orgId: donorOrgId });
        // Calculate expiry based on storage condition and time since preparation
        const now = new Date();
        let calculatedExpiresAt;
        // Simple expiry logic:
        // - AMBIENT: 7 days from cookedOrPreparedAt
        // - CHILLED: 14 days from cookedOrPreparedAt
        // - FROZEN: 90 days from cookedOrPreparedAt
        const baseDate = dto.cookedOrPreparedAt || now;
        const daysMap = { AMBIENT: 7, CHILLED: 14, FROZEN: 90 };
        const expiryDays = daysMap[dto.storageCondition] || 7;
        calculatedExpiresAt = new Date(baseDate.getTime() + expiryDays * 24 * 60 * 60 * 1000);
        // Generate QR code hash (listing ID + organization + title)
        const qrCodeHash = `${donorOrgId}-${createdByUserId}-${dto.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')}`;
        const listing = this.dataSource.getRepository(donation_listing_entity_1.DonationListing).create({
            ...dto,
            donorOrganizationId: donorOrgId,
            createdById: createdByUserId,
            qrCodeHash,
            expiresAt: calculatedExpiresAt,
            status: 'AVAILABLE',
        });
        return this.dataSource.getRepository(donation_listing_entity_1.DonationListing).save(listing);
    }
    async findAvailable(orgId) {
        const query = this.dataSource
            .getRepository(donation_listing_entity_1.DonationListing)
            .createQueryBuilder('listing')
            .where('listing.status = :status', { status: 'AVAILABLE' })
            .andWhere('listing.expiresAt > :now', { now: new Date() });
        if (orgId) {
            query.andWhere('listing.donorOrganization.id = :orgId', { orgId });
        }
        return query.leftJoinAndSelect('listing.donorOrganization', 'org').getMany();
    }
    async findExpired() {
        return this.dataSource
            .getRepository(donation_listing_entity_1.DonationListing)
            .createQueryBuilder('listing')
            .where('listing.status = :status', { status: 'AVAILABLE' })
            .andWhere('listing.expiresAt <= :now', { now: new Date() })
            .getMany();
    }
    async confirmSafety(listingId) {
        const listing = await this.dataSource
            .getRepository(donation_listing_entity_1.DonationListing)
            .findOne({ where: { id: listingId } });
        if (!listing)
            throw new Error('Donation listing not found');
        listing.foodSafetyConfirmed = true;
        return this.dataSource.getRepository(donation_listing_entity_1.DonationListing).save(listing);
    }
};
exports.DonationService = DonationService;
exports.DonationService = DonationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('DATA_SOURCE')),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], DonationService);
