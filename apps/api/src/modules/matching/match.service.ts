import { Injectable, Inject } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { DonationListing } from '../../entities/donation-listing.entity';
import { FoodRequest } from '../../entities/food-request.entity';
import { DonationMatch } from '../../entities/donation-match.entity';

@Injectable()
export class MatchService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Geo-matching engine: Find nearest matches for a donation listing
   * Uses PostGIS to calculate distance and filter by urgency and expiry
   */
  async findMatchesForListing(listingId: string, maxDistanceKm: number = 50) {
    const query = this.dataSource
      .getRepository(DonationListing)
      .createQueryBuilder('listing')
      .where('listing.status = :status', { status: 'AVAILABLE' })
      .andWhere('listing.expiresAt > :now', { now: new Date() })
      .andWhere('ST_Distance(listing.pickupLocation::geography, ST_SetSRID(ST_MakePoint(0, 0), 4326)) / 1000 <= :maxDist', { maxDist: maxDistanceKm })
      .select([
        'listing.id',
        'listing.title',
        'ABS(ST_Distance(listing.pickupLocation::geography, ST_SetSRID(ST_MakePoint(0, 0), 4326)) / 1000) as distance',
      ])
      .setParameters({
        maxDist: maxDistanceKm,
      });

    const results = await query.getRawMany();
    return results.map(r => ({
      listingId: r.id,
      title: r.title,
      distanceKm: parseFloat(r.distance),
    }));
  }

  /**
   * Geo-matching engine: Find nearest matches for a food request
   * Uses PostGIS to calculate distance between request delivery location and available listings
   */
  async findMatchesForRequest(requestId: string, maxDistanceKm: number = 50) {
    const request = await this.dataSource
      .getRepository(FoodRequest)
      .findOne({ where: { id: requestId } });

    if (!request) throw new Error('Request not found');

    const query = this.dataSource
      .getRepository(DonationListing)
      .createQueryBuilder('listing')
      .where('listing.status = :status', { status: 'AVAILABLE' })
      .andWhere('listing.foodSafetyConfirmed = :confirmed', { confirmed: true })
      .andWhere('listing.expiresAt > :now', { now: new Date() })
      .andWhere('ST_Distance(listing.pickupLocation::geography, request.deliveryLocation::geography) / 1000 <= :maxDist', { maxDist: maxDistanceKm })
      .select([
        'listing.id',
        'listing.title',
        'ABS(ST_Distance(listing.pickupLocation::geography, request.deliveryLocation::geography)) / 1000 as distance',
        'listing.storageCondition',
      ])
      .setParameters({
        maxDist: maxDistanceKm,
      });

    const results = await query.getRawMany();
    return results.map(r => ({
      listingId: r.id,
      title: r.title,
      distanceKm: parseFloat(r.distance),
      storageCondition: r.storageCondition,
    }));
  }

  /**
   * Create a match between a listing and request
   */
  async createMatch(listingId: string, requestId: string) {
    const match = this.dataSource.getRepository(DonationMatch).create({
      listingId,
      requestId,
      distanceKm: 0, // Will be calculated
      status: 'PENDING',
    });

    return this.dataSource.getRepository(DonationMatch).save(match);
  }

  /**
   * Accept a match (logistics org accepts)
   */
  async acceptMatch(matchId: string, logisticsOrgId: string) {
    const match = await this.dataSource.getRepository(DonationMatch).findOne({
      where: { id: matchId },
      relations: ['listing', 'request'],
    });

    if (!match) throw new Error('Match not found');
    if (match.status !== 'PENDING') throw new Error('Match already accepted');

    match.status = 'ACCEPTED';
    match.acceptedAt = new Date();
    match.logisticsOrgId = logisticsOrgId;

    return this.dataSource.getRepository(DonationMatch).save(match);
  }
}
