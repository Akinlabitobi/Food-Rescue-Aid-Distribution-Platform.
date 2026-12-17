import { OrganizationService } from './organization.service';
export declare class OrganizationController {
    private readonly orgService;
    constructor(orgService: OrganizationService);
    create(dto: {
        name: string;
        type: 'DONOR' | 'RECIPIENT' | 'LOGISTICS';
        phone: string;
        email: string;
        state: string;
        lga: string;
        address: string;
        password: string;
    }): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    verify(id: string, req: any): Promise<any>;
    updateRating(id: string, rating: number): Promise<any>;
    remove(id: string): Promise<any>;
}
