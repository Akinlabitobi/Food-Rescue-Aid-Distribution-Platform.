import { Injectable, Inject } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { FoodRequest } from '../../entities/food-request.entity';
import { DonationListing } from '../../entities/donation-listing.entity';
import { Organization } from '../accounts/organization.entity';

@Injectable()
export class RequestService {
  constructor(
    @Inject('DATA_SOURCE') private readonly dataSource: DataSource,
  ) {}

  async create(dto: {
    recipientOrgId: string;
    beneficiaryCount: number;
    requiredBy: Date;
    urgency: 'NORMAL' | 'URGENT' | 'CRITICAL';
    deliveryLocation: { lat: number; lng: number };
    requestedByUserId: string;
  }) {
    // Validate that the recipient org exists
    const orgRepo = this.dataSource.getRepository(Organization);
    const recipientOrg = await orgRepo.findOne({ where: { id: dto.recipientOrgId } });
    if (!recipientOrg) throw new Error('Recipient organization not found');

    // Calculate distance from origin (0,0) to delivery location for reference
    // In production, this would be the actual user's location

    const request = this.dataSource.getRepository(FoodRequest).create({
      ...dto,
      recipientOrganizationId: dto.recipientOrgId,
      requestedById: dto.requestedByUserId,
      status: 'OPEN',
    });

    return this.dataSource.getRepository(FoodRequest).save(request);
  }

  async findAvailable() {
    return this.dataSource
      .getRepository(FoodRequest)
      .createQueryBuilder('request')
      .where('request.status = :status', { status: 'OPEN' })
      .andWhere('request.requiredBy > :now', { now: new Date() })
      .orderBy('request.urgency', 'ASC')
      .getMany();
  }

  async findUrgent() {
    return this.dataSource
      .getRepository(FoodRequest)
      .createQueryBuilder('request')
      .where('request.status = :status', { status: 'OPEN' })
      .andWhere('request.urgency = :urgency', { urgency: 'URGENT' })
      .andWhere('request.requiredBy > :now', { now: new Date() })
      .orderBy('ST_Distance(request.deliveryLocation::geography, ST_SetSRID(ST_MakePoint(0, 0), 4326))', 'ASC')
      .getMany();
  }

  async findByOrg(orgId: string) {
    return this.dataSource
      .getRepository(FoodRequest)
      .createQueryBuilder('request')
      .where('request.recipientOrganization.id = :orgId', { orgId })
      .andWhere('request.requiredBy > :now', { now: new Date() })
      .orderBy('request.urgency', 'ASC')
      .getMany();
  }

  async findByUrgency(urgency: 'NORMAL' | 'URGENT' | 'CRITICAL') {
    return this.dataSource
      .getRepository(FoodRequest)
      .createQueryBuilder('request')
      .where('request.status = :status', { status: 'OPEN' })
      .andWhere('request.urgency = :urgency', { urgency })
      .andWhere('request.requiredBy > :now', { now: new Date() })
      .orderBy('request.requiredBy', 'ASC')
      .getMany();
  }

  async acceptRequest(requestId: string, logisticsOrgId: string) {
    const request = await this.dataSource.getRepository(FoodRequest).findOne({
      where: { id: requestId },
      relations: ['recipientOrganization'],
    });

    if (!request) throw new Error('Request not found');
    if (request.status !== 'OPEN') throw new Error('Request not in open state');

    request.status = 'MATCHED';
    request.recipientOrganizationId = logisticsOrgId;

    return this.dataSource.getRepository(FoodRequest).save(request);
  }

  async markFulfilled(requestId: string) {
    const request = await this.dataSource.getRepository(FoodRequest).findOne({
      where: { id: requestId },
    });

    if (!request) throw new Error('Request not found');

    request.status = 'FULFILLED';
    return this.dataSource.getRepository(FoodRequest).save(request);
  }
}
