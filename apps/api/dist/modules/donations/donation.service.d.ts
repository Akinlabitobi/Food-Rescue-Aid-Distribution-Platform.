import { DataSource } from 'typeorm';
import { DonationListing } from '../../entities/donation-listing.entity';
import { CreateDonationDto } from '../../dtos/create-donation.dto';
export declare class DonationService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    create(dto: CreateDonationDto, donorOrgId: string, createdByUserId: string): Promise<DonationListing[]>;
    findAvailable(orgId?: string): Promise<DonationListing[]>;
    findExpired(): Promise<DonationListing[]>;
    confirmSafety(listingId: string): Promise<DonationListing>;
}
