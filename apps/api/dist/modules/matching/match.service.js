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
exports.MatchService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const donation_listing_entity_1 = require("../../entities/donation-listing.entity");
const food_request_entity_1 = require("../../entities/food-request.entity");
const donation_match_entity_1 = require("../../entities/donation-match.entity");
let MatchService = class MatchService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    /**
     * Geo-matching engine: Find nearest matches for a donation listing
     * Uses PostGIS to calculate distance and filter by urgency and expiry
     */
    async findMatchesForListing(listingId, maxDistanceKm = 50) {
        const query = this.dataSource
            .getRepository(donation_listing_entity_1.DonationListing)
            .createQueryBuilder('listing')
            .where('listing.status = :status', { status: 'AVAILABLE' })
            .andWhere('listing.expiresAt > :now', { now: new Date() })
            .andWhere('ST_Distance(listing.pickupLocation::geography, ST_SetSRID(ST_MakePoint(0, 0), 4326)) / 1000 <= :maxDist', { maxDist: maxDistanceKm })
            .select([
            'listing.id',
            'listing.title',
            'ABS(ST_Distance(listing.pickupLocation::geography, ST_SetSRID(ST_MakePoint(0, 0), 4326)) / 1000) as distance',
        ])
            .setParameters({
            maxDist: maxDistanceKm,
        });
        const results = await query.getRawMany();
        return results.map(r => ({
            listingId: r.id,
            title: r.title,
            distanceKm: parseFloat(r.distance),
        }));
    }
    /**
     * Geo-matching engine: Find nearest matches for a food request
     * Uses PostGIS to calculate distance between request delivery location and available listings
     */
    async findMatchesForRequest(requestId, maxDistanceKm = 50) {
        const request = await this.dataSource
            .getRepository(food_request_entity_1.FoodRequest)
            .findOne({ where: { id: requestId } });
        if (!request)
            throw new Error('Request not found');
        const query = this.dataSource
            .getRepository(donation_listing_entity_1.DonationListing)
            .createQueryBuilder('listing')
            .where('listing.status = :status', { status: 'AVAILABLE' })
            .andWhere('listing.foodSafetyConfirmed = :confirmed', { confirmed: true })
            .andWhere('listing.expiresAt > :now', { now: new Date() })
            .andWhere('ST_Distance(listing.pickupLocation::geography, request.deliveryLocation::geography) / 1000 <= :maxDist', { maxDist: maxDistanceKm })
            .select([
            'listing.id',
            'listing.title',
            'ABS(ST_Distance(listing.pickupLocation::geography, request.deliveryLocation::geography)) / 1000 as distance',
            'listing.storageCondition',
        ])
            .setParameters({
            maxDist: maxDistanceKm,
        });
        const results = await query.getRawMany();
        return results.map(r => ({
            listingId: r.id,
            title: r.title,
            distanceKm: parseFloat(r.distance),
            storageCondition: r.storageCondition,
        }));
    }
    /**
     * Create a match between a listing and request
     */
    async createMatch(listingId, requestId) {
        const match = this.dataSource.getRepository(donation_match_entity_1.DonationMatch).create({
            listingId,
            requestId,
            distanceKm: 0, // Will be calculated
            status: 'PENDING',
        });
        return this.dataSource.getRepository(donation_match_entity_1.DonationMatch).save(match);
    }
    /**
     * Accept a match (logistics org accepts)
     */
    async acceptMatch(matchId, logisticsOrgId) {
        const match = await this.dataSource.getRepository(donation_match_entity_1.DonationMatch).findOne({
            where: { id: matchId },
            relations: ['listing', 'request'],
        });
        if (!match)
            throw new Error('Match not found');
        if (match.status !== 'PENDING')
            throw new Error('Match already accepted');
        match.status = 'ACCEPTED';
        match.acceptedAt = new Date();
        match.logisticsOrgId = logisticsOrgId;
        return this.dataSource.getRepository(donation_match_entity_1.DonationMatch).save(match);
    }
};
exports.MatchService = MatchService;
exports.MatchService = MatchService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], MatchService);
