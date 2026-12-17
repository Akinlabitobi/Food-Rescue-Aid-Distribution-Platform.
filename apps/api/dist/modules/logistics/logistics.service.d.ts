import { DataSource } from 'typeorm';
import { Delivery } from '../../entities/delivery.entity';
export declare class LogisticsService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    /**
     * Assign a delivery to a logistics organization and driver
     */
    assignDelivery(matchId: string, logisticsOrgId: string, driverUserId: string): Promise<Delivery[]>;
    /**
     * Dispatch delivery for a matched request
     * Called when a match is accepted - creates delivery with OTPs
     */
    dispatchForMatch(matchId: string, logisticsOrgId: string, driverUserId: string): Promise<Delivery[]>;
    /**
     * Update delivery status to PICKED_UP
     */
    markPickedUp(deliveryId: string, otp: string): Promise<Delivery>;
    /**
     * Update delivery status to IN_TRANSIT or DELIVERED
     */
    updateStatus(deliveryId: string, status: 'IN_TRANSIT' | 'DELIVERED', otp: string): Promise<Delivery>;
    /**
     * Mark delivery as failed
     */
    markFailed(deliveryId: string, reason: string): Promise<Delivery>;
    /**
     * Get delivery by match ID
     */
    getDeliveryByMatch(matchId: string): Promise<Delivery | null>;
}
