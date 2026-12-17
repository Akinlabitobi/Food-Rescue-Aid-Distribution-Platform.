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
exports.RequestService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const food_request_entity_1 = require("../../entities/food-request.entity");
const organization_entity_1 = require("../accounts/organization.entity");
let RequestService = class RequestService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async create(dto) {
        // Validate that the recipient org exists
        const orgRepo = this.dataSource.getRepository(organization_entity_1.Organization);
        const recipientOrg = await orgRepo.findOne({ where: { id: dto.recipientOrgId } });
        if (!recipientOrg)
            throw new Error('Recipient organization not found');
        // Calculate distance from origin (0,0) to delivery location for reference
        // In production, this would be the actual user's location
        const request = this.dataSource.getRepository(food_request_entity_1.FoodRequest).create({
            ...dto,
            recipientOrganizationId: dto.recipientOrgId,
            requestedById: dto.requestedByUserId,
            status: 'OPEN',
        });
        return this.dataSource.getRepository(food_request_entity_1.FoodRequest).save(request);
    }
    async findAvailable() {
        return this.dataSource
            .getRepository(food_request_entity_1.FoodRequest)
            .createQueryBuilder('request')
            .where('request.status = :status', { status: 'OPEN' })
            .andWhere('request.requiredBy > :now', { now: new Date() })
            .orderBy('request.urgency', 'ASC')
            .getMany();
    }
    async findUrgent() {
        return this.dataSource
            .getRepository(food_request_entity_1.FoodRequest)
            .createQueryBuilder('request')
            .where('request.status = :status', { status: 'OPEN' })
            .andWhere('request.urgency = :urgency', { urgency: 'URGENT' })
            .andWhere('request.requiredBy > :now', { now: new Date() })
            .orderBy('ST_Distance(request.deliveryLocation::geography, ST_SetSRID(ST_MakePoint(0, 0), 4326))', 'ASC')
            .getMany();
    }
    async findByOrg(orgId) {
        return this.dataSource
            .getRepository(food_request_entity_1.FoodRequest)
            .createQueryBuilder('request')
            .where('request.recipientOrganization.id = :orgId', { orgId })
            .andWhere('request.requiredBy > :now', { now: new Date() })
            .orderBy('request.urgency', 'ASC')
            .getMany();
    }
    async findByUrgency(urgency) {
        return this.dataSource
            .getRepository(food_request_entity_1.FoodRequest)
            .createQueryBuilder('request')
            .where('request.status = :status', { status: 'OPEN' })
            .andWhere('request.urgency = :urgency', { urgency })
            .andWhere('request.requiredBy > :now', { now: new Date() })
            .orderBy('request.requiredBy', 'ASC')
            .getMany();
    }
    async acceptRequest(requestId, logisticsOrgId) {
        const request = await this.dataSource.getRepository(food_request_entity_1.FoodRequest).findOne({
            where: { id: requestId },
            relations: ['recipientOrganization'],
        });
        if (!request)
            throw new Error('Request not found');
        if (request.status !== 'OPEN')
            throw new Error('Request not in open state');
        request.status = 'MATCHED';
        request.recipientOrganizationId = logisticsOrgId;
        return this.dataSource.getRepository(food_request_entity_1.FoodRequest).save(request);
    }
    async markFulfilled(requestId) {
        const request = await this.dataSource.getRepository(food_request_entity_1.FoodRequest).findOne({
            where: { id: requestId },
        });
        if (!request)
            throw new Error('Request not found');
        request.status = 'FULFILLED';
        return this.dataSource.getRepository(food_request_entity_1.FoodRequest).save(request);
    }
};
exports.RequestService = RequestService;
exports.RequestService = RequestService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('DATA_SOURCE')),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], RequestService);
