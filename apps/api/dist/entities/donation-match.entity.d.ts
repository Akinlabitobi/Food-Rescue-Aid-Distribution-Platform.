import { DonationListing } from '../entities/donation-listing.entity';
import { FoodRequest } from '../entities/food-request.entity';
export declare class DonationMatch {
    id: string;
    listing: DonationListing;
    request: FoodRequest;
    distanceKm: number;
    status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'MATCHED';
    matchedAt: Date;
    acceptedAt: Date | null;
    donorRating: number;
    recipientRating: number;
}
