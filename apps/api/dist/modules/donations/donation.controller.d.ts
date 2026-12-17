import { DonationService } from './donation.service';
import { CreateDonationDto } from '../dtos/create-donation.dto';
export declare class DonationController {
    private readonly donationService;
    constructor(donationService: DonationService);
    create(dto: CreateDonationDto, req: any): Promise<import("../../entities/donation-listing.entity").DonationListing[]>;
    findAvailable(req: any): Promise<import("../../entities/donation-listing.entity").DonationListing[]>;
    findExpired(): Promise<import("../../entities/donation-listing.entity").DonationListing[]>;
    confirmSafety(id: string): Promise<import("../../entities/donation-listing.entity").DonationListing>;
}
