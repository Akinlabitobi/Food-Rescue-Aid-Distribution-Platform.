import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DonationMatch } from '../entities/donation-match.entity';
import { MatchController } from './match.controller';
import { MatchService } from './match.service';

@Module({
  imports: [TypeOrmModule.forFeature([DonationMatch])],
  controllers: [MatchController],
  providers: [MatchService],
  exports: [MatchService],
})
export class MatchingModule {}
