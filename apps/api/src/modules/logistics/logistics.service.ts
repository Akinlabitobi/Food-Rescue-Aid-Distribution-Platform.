import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DonationMatch } from '../../entities/donation-match.entity';
import { Delivery } from '../../entities/delivery.entity';
import { Organization } from '../../entities/organization.entity';

@Injectable()
export class LogisticsService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Assign a delivery to a logistics organization and driver
   */
  async assignDelivery(matchId: string, logisticsOrgId: string, driverUserId: string) {
    const match = await this.dataSource
      .getRepository(DonationMatch)
      .findOne({ where: { id: matchId }, relations: ['listing', 'request'] });

    if (!match) throw new Error('Match not found');

    const delivery = this.dataSource.getRepository(Delivery).create({
      matchId,
      logisticsOrgId,
      driverUserId,
      pickupOtp: Math.floor(100000 + Math.random() * 900000).toString(), // 6-digit OTP
      deliveryOtp: Math.floor(100000 + Math.random() * 900000).toString(),
      status: 'PENDING_PICKUP',
    });

    return this.dataSource.getRepository(Delivery).save(delivery);
  }

  /**
   * Dispatch delivery for a matched request
   * Called when a match is accepted - creates delivery with OTPs
   */
  async dispatchForMatch(matchId: string, logisticsOrgId: string, driverUserId: string) {
    // Verify the match exists and is accepted
    const match = await this.dataSource
      .getRepository(DonationMatch)
      .findOne({ where: { id: matchId }, relations: ['listing', 'request'] });

    if (!match) throw new Error('Match not found');
    if (match.status !== 'ACCEPTED') throw new Error('Match not accepted');

    // Check that the associated request has a logistics org assigned
    if (!match.request.logisticsOrgId) throw new Error('Request has no logistics org assigned');

    const delivery = this.dataSource.getRepository(Delivery).create({
      matchId,
      logisticsOrgId,
      driverUserId,
      pickupOtp: Math.floor(100000 + Math.random() * 900000).toString(), // 6-digit OTP
      deliveryOtp: Math.floor(100000 + Math.random() * 900000).toString(),
      status: 'PENDING_PICKUP',
    });

    return this.dataSource.getRepository(Delivery).save(delivery);
  }

  /**
   * Update delivery status to PICKED_UP
   */
  async markPickedUp(deliveryId: string, otp: string) {
    const delivery = await this.dataSource.getRepository(Delivery).findOne({
      where: { id: deliveryId },
    });

    if (!delivery) throw new Error('Delivery not found');
    if (delivery.status !== 'PENDING_PICKUP') throw new Error('Delivery not in pickup state');

    // Verify OTP
    if (delivery.pickupOtp !== otp) throw new Error('Invalid pickup OTP');

    delivery.status = 'PICKED_UP';
    delivery.startedAt = new Date();

    return this.dataSource.getRepository(Delivery).save(delivery);
  }

  /**
   * Update delivery status to IN_TRANSIT or DELIVERED
   */
  async updateStatus(deliveryId: string, status: 'IN_TRANSIT' | 'DELIVERED', otp: string) {
    const delivery = await this.dataSource.getRepository(Delivery).findOne({
      where: { id: deliveryId },
    });

    if (!delivery) throw new Error('Delivery not found');

    // For DELIVERED, verify delivery OTP
    if (status === 'DELIVERED') {
      if (delivery.deliveryOtp !== otp) throw new Error('Invalid delivery OTP');
    }

    delivery.status = status;
    if (status === 'DELIVERED') {
      delivery.completedAt = new Date();

      // Update match status
      await this.dataSource
        .getRepository(DonationMatch)
        .update(delivery.matchId, { status: 'MATCHED', acceptedAt: new Date() });
    }

    return this.dataSource.getRepository(Delivery).save(delivery);
  }

  /**
   * Mark delivery as failed
   */
  async markFailed(deliveryId: string, reason: string) {
    const delivery = await this.dataSource.getRepository(Delivery).findOne({
      where: { id: deliveryId },
    });

    if (!delivery) throw new Error('Delivery not found');

    delivery.status = 'FAILED';
    delivery.completedAt = new Date();

    return this.dataSource.getRepository(Delivery).save(delivery);
  }

  /**
   * Get delivery by match ID
   */
  async getDeliveryByMatch(matchId: string) {
    return this.dataSource.getRepository(Delivery).findOne({
      where: { matchId },
      relations: ['driver', 'logisticsOrganization'],
    });
  }
}
