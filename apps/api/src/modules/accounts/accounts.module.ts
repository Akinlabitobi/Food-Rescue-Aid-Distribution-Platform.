import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { UserService } from './user.service';
import { OrganizationService } from './organization.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Organization])],
  providers: [UserService, OrganizationService],
  exports: [UserService, OrganizationService],
})
export class AccountsModule {}
