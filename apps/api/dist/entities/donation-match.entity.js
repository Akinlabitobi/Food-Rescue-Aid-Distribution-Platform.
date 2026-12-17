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
exports.DonationMatch = void 0;
const typeorm_1 = require("typeorm");
const donation_listing_entity_1 = require("../entities/donation-listing.entity");
const food_request_entity_1 = require("../entities/food-request.entity");
let DonationMatch = class DonationMatch {
};
exports.DonationMatch = DonationMatch;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DonationMatch.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => donation_listing_entity_1.DonationListing, (listing) => listing.match),
    (0, typeorm_1.JoinColumn)({ name: 'listing_id' }),
    __metadata("design:type", donation_listing_entity_1.DonationListing)
], DonationMatch.prototype, "listing", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => food_request_entity_1.FoodRequest, (request) => request.match),
    (0, typeorm_1.JoinColumn)({ name: 'request_id' }),
    __metadata("design:type", food_request_entity_1.FoodRequest)
], DonationMatch.prototype, "request", void 0);
__decorate([
    (0, typeorm_1.Column)({ precision: 6, scale: 2 }),
    __metadata("design:type", Number)
], DonationMatch.prototype, "distanceKm", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'PENDING' }),
    __metadata("design:type", String)
], DonationMatch.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' }),
    __metadata("design:type", Date)
], DonationMatch.prototype, "matchedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], DonationMatch.prototype, "acceptedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ precision: 3, scale: 2, default: 5.00 }),
    __metadata("design:type", Number)
], DonationMatch.prototype, "donorRating", void 0);
__decorate([
    (0, typeorm_1.Column)({ precision: 3, scale: 2, default: 5.00 }),
    __metadata("design:type", Number)
], DonationMatch.prototype, "recipientRating", void 0);
exports.DonationMatch = DonationMatch = __decorate([
    (0, typeorm_1.Entity)()
], DonationMatch);
