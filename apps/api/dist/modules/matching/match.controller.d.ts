import { MatchService } from './match.service';
export declare class MatchController {
    private readonly matchService;
    constructor(matchService: MatchService);
    createMatch(dto: {
        requestId: string;
    }, req: any): Promise<import("../../entities/donation-match.entity").DonationMatch[]>;
    acceptMatch(matchId: string, req: any): Promise<import("../../entities/donation-match.entity").DonationMatch>;
    findMatches(req: any): Promise<{
        listingId: any;
        title: any;
        distanceKm: number;
    }[]>;
}
