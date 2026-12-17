import { DonationListing } from './donation-listing.entity';
export declare class DonationItem {
    id: string;
    listing: DonationListing;
    itemName: string;
    quantity: number;
    unit: string;
    estimatedServings: number;
    qrCodeHash: string;
    createdAt: Date;
}
