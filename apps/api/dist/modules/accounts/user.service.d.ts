import { Repository } from 'typeorm';
import { User } from './user.entity';
export declare class UserService {
    private userRepo;
    constructor(userRepo: Repository<User>);
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    create(data: {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        password: string;
        organizationId?: string;
        role?: 'admin' | 'member' | 'driver';
    }): Promise<User>;
    updatePassword(userId: string, newPassword: string): Promise<User>;
}
