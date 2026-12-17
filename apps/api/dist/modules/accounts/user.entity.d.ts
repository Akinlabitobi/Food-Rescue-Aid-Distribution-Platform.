import { Organization } from './organization.entity';
export declare class User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    passwordHash: string;
    isActive: boolean;
    ninaVerified: boolean;
    organization: Organization;
    role: 'admin' | 'member' | 'driver';
    createdAt: Date;
    updatedAt: Date;
}
