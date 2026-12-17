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
exports.LogisticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const donation_match_entity_1 = require("../../entities/donation-match.entity");
const delivery_entity_1 = require("../../entities/delivery.entity");
let LogisticsService = class LogisticsService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    /**
     * Assign a delivery to a logistics organization and driver
     */
    async assignDelivery(matchId, logisticsOrgId, driverUserId) {
        const match = await this.dataSource
            .getRepository(donation_match_entity_1.DonationMatch)
            .findOne({ where: { id: matchId }, relations: ['listing', 'request'] });
        if (!match)
            throw new Error('Match not found');
        const delivery = this.dataSource.getRepository(delivery_entity_1.Delivery).create({
            matchId,
            logisticsOrgId,
            driverUserId,
            pickupOtp: Math.floor(100000 + Math.random() * 900000).toString(), // 6-digit OTP
            deliveryOtp: Math.floor(100000 + Math.random() * 900000).toString(),
            status: 'PENDING_PICKUP',
        });
        return this.dataSource.getRepository(delivery_entity_1.Delivery).save(delivery);
    }
    /**
     * Dispatch delivery for a matched request
     * Called when a match is accepted - creates delivery with OTPs
     */
    async dispatchForMatch(matchId, logisticsOrgId, driverUserId) {
        // Verify the match exists and is accepted
        const match = await this.dataSource
            .getRepository(donation_match_entity_1.DonationMatch)
            .findOne({ where: { id: matchId }, relations: ['listing', 'request'] });
        if (!match)
            throw new Error('Match not found');
        if (match.status !== 'ACCEPTED')
            throw new Error('Match not accepted');
        // Check that the associated request has a logistics org assigned
        if (!match.request.logisticsOrgId)
            throw new Error('Request has no logistics org assigned');
        const delivery = this.dataSource.getRepository(delivery_entity_1.Delivery).create({
            matchId,
            logisticsOrgId,
            driverUserId,
            pickupOtp: Math.floor(100000 + Math.random() * 900000).toString(), // 6-digit OTP
            deliveryOtp: Math.floor(100000 + Math.random() * 900000).toString(),
            status: 'PENDING_PICKUP',
        });
        return this.dataSource.getRepository(delivery_entity_1.Delivery).save(delivery);
    }
    /**
     * Update delivery status to PICKED_UP
     */
    async markPickedUp(deliveryId, otp) {
        const delivery = await this.dataSource.getRepository(delivery_entity_1.Delivery).findOne({
            where: { id: deliveryId },
        });
        if (!delivery)
            throw new Error('Delivery not found');
        if (delivery.status !== 'PENDING_PICKUP')
            throw new Error('Delivery not in pickup state');
        // Verify OTP
        if (delivery.pickupOtp !== otp)
            throw new Error('Invalid pickup OTP');
        delivery.status = 'PICKED_UP';
        delivery.startedAt = new Date();
        return this.dataSource.getRepository(delivery_entity_1.Delivery).save(delivery);
    }
    /**
     * Update delivery status to IN_TRANSIT or DELIVERED
     */
    async updateStatus(deliveryId, status, otp) {
        const delivery = await this.dataSource.getRepository(delivery_entity_1.Delivery).findOne({
            where: { id: deliveryId },
        });
        if (!delivery)
            throw new Error('Delivery not found');
        // For DELIVERED, verify delivery OTP
        if (status === 'DELIVERED') {
            if (delivery.deliveryOtp !== otp)
                throw new Error('Invalid delivery OTP');
        }
        delivery.status = status;
        if (status === 'DELIVERED') {
            delivery.completedAt = new Date();
            // Update match status
            await this.dataSource
                .getRepository(donation_match_entity_1.DonationMatch)
                .update(delivery.matchId, { status: 'MATCHED', acceptedAt: new Date() });
        }
        return this.dataSource.getRepository(delivery_entity_1.Delivery).save(delivery);
    }
    /**
     * Mark delivery as failed
     */
    async markFailed(deliveryId, reason) {
        const delivery = await this.dataSource.getRepository(delivery_entity_1.Delivery).findOne({
            where: { id: deliveryId },
        });
        if (!delivery)
            throw new Error('Delivery not found');
        delivery.status = 'FAILED';
        delivery.completedAt = new Date();
        return this.dataSource.getRepository(delivery_entity_1.Delivery).save(delivery);
    }
    /**
     * Get delivery by match ID
     */
    async getDeliveryByMatch(matchId) {
        return this.dataSource.getRepository(delivery_entity_1.Delivery).findOne({
            where: { matchId },
            relations: ['driver', 'logisticsOrganization'],
        });
    }
};
exports.LogisticsService = LogisticsService;
exports.LogisticsService = LogisticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], LogisticsService);
