import { DataSource } from 'typeorm';
import { DonationMatch } from '../../entities/donation-match.entity';
export declare class MatchService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    /**
     * Geo-matching engine: Find nearest matches for a donation listing
     * Uses PostGIS to calculate distance and filter by urgency and expiry
     */
    findMatchesForListing(listingId: string, maxDistanceKm?: number): Promise<{
        listingId: any;
        title: any;
        distanceKm: number;
    }[]>;
    /**
     * Geo-matching engine: Find nearest matches for a food request
     * Uses PostGIS to calculate distance between request delivery location and available listings
     */
    findMatchesForRequest(requestId: string, maxDistanceKm?: number): Promise<{
        listingId: any;
        title: any;
        distanceKm: number;
        storageCondition: any;
    }[]>;
    /**
     * Create a match between a listing and request
     */
    createMatch(listingId: string, requestId: string): Promise<DonationMatch[]>;
    /**
     * Accept a match (logistics org accepts)
     */
    acceptMatch(matchId: string, logisticsOrgId: string): Promise<DonationMatch>;
}
