import { Repository } from 'typeorm';
import { Organization } from '../entities/organization.entity';
export declare class OrganizationService {
    private orgRepo;
    constructor(orgRepo: Repository<Organization>);
    findByEmail(email: string): Promise<Organization | null>;
    findById(id: string): Promise<Organization | null>;
    create(data: {
        name: string;
        type: 'DONOR' | 'RECIPIENT' | 'LOGISTICS';
        phone: string;
        email: string;
        state: string;
        lga: string;
        address: string;
        password: string;
    }): Promise<Organization>;
    verifyOrganization(orgId: string, adminUserId: string): Promise<Organization>;
    updateSafetyRating(orgId: string, newRating: number): Promise<Organization>;
}
