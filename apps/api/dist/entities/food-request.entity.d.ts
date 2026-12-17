import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
export declare class FoodRequest {
    id: string;
    recipientOrganization: Organization;
    requestedBy: User;
    beneficiaryCount: number;
    requiredBy: Date;
    urgency: 'NORMAL' | 'URGENT' | 'CRITICAL';
    deliveryLocation: string;
    status: 'OPEN' | 'MATCHED' | 'CANCELLED' | 'FULFILLED';
    createdAt: Date;
    updatedAt: Date;
}
