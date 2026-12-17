import { Controller, Post, Body, Get, Param, Put, Delete, UseGuards, Req } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { Organization } from '../entities/organization.entity';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('api/organizations')
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async create(@Body() dto: {
    name: string;
    type: 'DONOR' | 'RECIPIENT' | 'LOGISTICS';
    phone: string;
    email: string;
    state: string;
    lga: string;
    address: string;
    password: string;
  }) {
    return this.orgService.create(dto);
  }

  @Get()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async findAll() {
    return this.orgService.findAll();
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async findOne(@Param('id') id: string) {
    return this.orgService.findById(id);
  }

  @Put(':id/verify')
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async verify(@Param('id') id: string, @Req() req: any) {
    return this.orgService.verifyOrganization(id, req.user.sub);
  }

  @Put(':id/rating')
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async updateRating(@Param('id') id: string, @Body('rating') rating: number) {
    return this.orgService.updateSafetyRating(id, rating);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async remove(@Param('id') id: string) {
    return this.orgService.remove(id);
  }
}
