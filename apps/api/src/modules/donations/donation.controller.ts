import { Controller, Post, Body, Get, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { DonationService } from './donation.service';
import { CreateDonationDto } from '../dtos/create-donation.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('api/donations')
export class DonationController {
  constructor(private readonly donationService: DonationService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async create(@Body() dto: CreateDonationDto, @Req() req: any) {
    return this.donationService.create(dto, req.user.organizationId, req.user.id);
  }

  @Get()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async findAvailable(@Req() req: any) {
    return this.donationService.findAvailable(req.user.organizationId);
  }

  @Get('/expired')
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async findExpired() {
    return this.donationService.findExpired();
  }

  @Put(':id/confirm-safety')
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async confirmSafety(@Param('id') id: string) {
    return this.donationService.confirmSafety(id);
  }
}
