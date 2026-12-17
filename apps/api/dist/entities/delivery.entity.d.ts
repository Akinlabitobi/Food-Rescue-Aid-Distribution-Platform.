import { DonationMatch } from './donation-match.entity';
import { Organization } from './organization.entity';
import { User } from './user.entity';
export declare class Delivery {
    id: string;
    match: DonationMatch;
    logisticsOrganization: Organization;
    driver: User;
    pickupOtp: string;
    deliveryOtp: string;
    proofOfDeliveryPhotoUrl: string | null;
    status: 'PENDING_PICKUP' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';
    startedAt: Date | null;
    completedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
