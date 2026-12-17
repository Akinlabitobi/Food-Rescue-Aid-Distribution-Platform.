import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';
import { MatchService } from './match.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('api/matches')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async createMatch(
    @Body() dto: { requestId: string },
    @Req() req: any,
  ) {
    return this.matchService.createMatch(req.user.organizationId, dto.requestId);
  }

  @Post('/:id/accept')
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async acceptMatch(@Param('id') matchId: string, @Req() req: any) {
    return this.matchService.acceptMatch(matchId, req.user.organizationId);
  }

  @Get()
  @UseGuards(AuthGuard)
  @Roles('admin')
  @UseGuards(RolesGuard)
  async findMatches(@Req() req: any) {
    return this.matchService.findMatchesForListing(req.user.organizationId);
  }
}
