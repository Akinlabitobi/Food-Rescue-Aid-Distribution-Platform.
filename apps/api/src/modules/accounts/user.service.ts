import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './user.entity';
import { Organization } from './organization.entity';
import { HashPassword, CompareHash } from '../utils/hash.util';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { email }, relations: ['organization'] });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id }, relations: ['organization'] });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    organizationId?: string;
    role?: 'admin' | 'member' | 'driver';
  }): Promise<User> {
    const { password, ...rest } = data;
    const { hash, salt } = await HashPassword(password);

    const user = this.userRepo.create({
      ...rest,
      passwordHash: `${salt}:${hash}`,
      role: role || 'member',
    });

    return this.userRepo.save(user);
  }

  async updatePassword(userId: string, newPassword: string): Promise<User> {
    const user = await this.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');

    const { hash, salt } = await HashPassword(newPassword);
    user.passwordHash = `${salt}:${hash}`;
    return this.userRepo.save(user);
  }
}
