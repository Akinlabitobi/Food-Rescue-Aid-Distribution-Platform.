import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DonationListing } from '../entities/donation-listing.entity';
import { DonationItem } from '../entities/donation-item.entity';
import { DonationController } from './donation.controller';
import { DonationService } from './donation.service';

@Module({
  imports: [TypeOrmModule.forFeature([DonationListing, DonationItem])],
  controllers: [DonationController],
  providers: [DonationService],
  exports: [DonationService],
})
export class DonationsModule {}
