import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { HashPassword, CompareHash } from '../utils/hash.util';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
  ) {}

  async findByEmail(email: string): Promise<Organization | null> {
    return this.orgRepo.findOne({ where: { email } });
  }

  async findById(id: string): Promise<Organization | null> {
    return this.orgRepo.findOne({ where: { id }, relations: ['users'] });
  }

  async create(data: {
    name: string;
    type: 'DONOR' | 'RECIPIENT' | 'LOGISTICS';
    phone: string;
    email: string;
    state: string;
    lga: string;
    address: string;
    password: string;
  }): Promise<Organization> {
    const { password, ...rest } = data;
    const { hash, salt } = await HashPassword(password);

    const org = this.orgRepo.create({
      ...rest,
      passwordHash: `${salt}:${hash}`,
      verificationStatus: 'UNVERIFIED',
    });

    return this.orgRepo.save(org);
  }

  async verifyOrganization(orgId: string, adminUserId: string): Promise<Organization> {
    const org = await this.findById(orgId);
    if (!org) throw new UnauthorizedException('Organization not found');

    org.verificationStatus = 'VERIFIED';
    org.ninaVerified = true;
    return this.orgRepo.save(org);
  }

  async updateSafetyRating(orgId: string, newRating: number): Promise<Organization> {
    const org = await this.findById(orgId);
    if (!org) throw new UnauthorizedException('Organization not found');

    // Simple averaging with previous rating
    const current = org.safetyRating || 5.00;
    const totalRated = (org.ratingCount || 0) + 1;
    const averaged = ((current * (totalRated - 1)) + newRating) / totalRated;

    org.safetyRating = Math.round(averaged * 100) / 100;  // 2 decimal places
    org.ratingCount = totalRated;
    return this.orgRepo.save(org);
  }
}
