import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
export declare class DonationListing {
    id: string;
    donorOrganization: Organization;
    createdBy: User;
    title: string;
    description: string | null;
    storageCondition: 'AMBIENT' | 'CHILLED' | 'FROZEN';
    cookedOrPreparedAt: Date;
    expiresAt: Date;
    pickupWindowStart: Date;
    pickupWindowEnd: Date;
    pickupLocation: string;
    status: 'DRAFT' | 'AVAILABLE' | 'MATCHED' | 'IN_TRANSIT' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
    foodSafetyConfirmed: boolean;
    qrCodeHash: string | null;
    createdAt: Date;
    updatedAt: Date;
}
