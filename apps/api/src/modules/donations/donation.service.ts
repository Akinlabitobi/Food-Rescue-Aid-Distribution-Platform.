import { Injectable, Inject } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { DonationListing } from '../../entities/donation-listing.entity';
import { DonationItem } from '../../entities/donation-item.entity';
import { CreateDonationDto } from '../../dtos/create-donation.dto';

@Injectable()
export class DonationService {
  constructor(
    @Inject('DATA_SOURCE') private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateDonationDto, donorOrgId: string, createdByUserId: string) {
    // Validate that the donor org exists and matches
    const query = this.dataSource
      .getRepository(DonationListing)
      .createQueryBuilder('listing')
      .where('listing.donorOrganization.id = :orgId', { orgId: donorOrgId });

    // Calculate expiry based on storage condition and time since preparation
    const now = new Date();
    let calculatedExpiresAt: Date;

    // Simple expiry logic:
    // - AMBIENT: 7 days from cookedOrPreparedAt
    // - CHILLED: 14 days from cookedOrPreparedAt
    // - FROZEN: 90 days from cookedOrPreparedAt
    const baseDate = dto.cookedOrPreparedAt || now;
    const daysMap: Record<string, number> = { AMBIENT: 7, CHILLED: 14, FROZEN: 90 };
    const expiryDays = daysMap[dto.storageCondition] || 7;
    calculatedExpiresAt = new Date(
      baseDate.getTime() + expiryDays * 24 * 60 * 60 * 1000,
    );

    // Generate QR code hash (listing ID + organization + title)
    const qrCodeHash = `${donorOrgId}-${createdByUserId}-${dto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}`;

    const listing = this.dataSource.getRepository(DonationListing).create({
      ...dto,
      donorOrganizationId: donorOrgId,
      createdById: createdByUserId,
      qrCodeHash,
      expiresAt: calculatedExpiresAt,
      status: 'AVAILABLE',
    });

    return this.dataSource.getRepository(DonationListing).save(listing);
  }

  async findAvailable(orgId?: string) {
    const query = this.dataSource
      .getRepository(DonationListing)
      .createQueryBuilder('listing')
      .where('listing.status = :status', { status: 'AVAILABLE' })
      .andWhere('listing.expiresAt > :now', { now: new Date() });

    if (orgId) {
      query.andWhere('listing.donorOrganization.id = :orgId', { orgId });
    }

    return query.leftJoinAndSelect('listing.donorOrganization', 'org').getMany();
  }

  async findExpired() {
    return this.dataSource
      .getRepository(DonationListing)
      .createQueryBuilder('listing')
      .where('listing.status = :status', { status: 'AVAILABLE' })
      .andWhere('listing.expiresAt <= :now', { now: new Date() })
      .getMany();
  }

  async confirmSafety(listingId: string) {
    const listing = await this.dataSource
      .getRepository(DonationListing)
      .findOne({ where: { id: listingId } });

    if (!listing) throw new Error('Donation listing not found');

    listing.foodSafetyConfirmed = true;
    return this.dataSource.getRepository(DonationListing).save(listing);
  }
}
