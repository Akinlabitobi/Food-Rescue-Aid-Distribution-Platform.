import { DataSource } from 'typeorm';
import { FoodRequest } from '../../entities/food-request.entity';
export declare class RequestService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    create(dto: {
        recipientOrgId: string;
        beneficiaryCount: number;
        requiredBy: Date;
        urgency: 'NORMAL' | 'URGENT' | 'CRITICAL';
        deliveryLocation: {
            lat: number;
            lng: number;
        };
        requestedByUserId: string;
    }): Promise<FoodRequest[]>;
    findAvailable(): Promise<FoodRequest[]>;
    findUrgent(): Promise<FoodRequest[]>;
    findByOrg(orgId: string): Promise<FoodRequest[]>;
    findByUrgency(urgency: 'NORMAL' | 'URGENT' | 'CRITICAL'): Promise<FoodRequest[]>;
    acceptRequest(requestId: string, logisticsOrgId: string): Promise<FoodRequest>;
    markFulfilled(requestId: string): Promise<FoodRequest>;
}
