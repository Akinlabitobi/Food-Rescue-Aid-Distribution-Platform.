import { User } from './user.entity';
export declare class Organization {
    id: string;
    name: string;
    type: 'DONOR' | 'RECIPIENT' | 'LOGISTICS';
    cacRcNumber: string | null;
    verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
    phone: string;
    email: string;
    state: string;
    lga: string;
    address: string;
    location: string;
    ninaVerified: boolean;
    safetyRating: number;
    users: User[];
    createdAt: Date;
    updatedAt: Date;
}
