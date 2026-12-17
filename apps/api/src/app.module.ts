import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AccountsModule } from './modules/accounts/accounts.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { AuthModule } from './modules/auth/auth.module';
import { DonationsModule } from './modules/donations/donations.module';
import { RequestsModule } from './modules/requests/requests.module';
import { MatchingModule } from './modules/matching/matching.module';
import { LogisticsModule } from './modules/logistics/logistics.module';

import { Organization } from './modules/accounts/organization.entity';
import { User } from './modules/accounts/user.entity';
import { DonationListing } from './entities/donation-listing.entity';
import { DonationItem } from './entities/donation-item.entity';
import { FoodRequest } from './entities/food-request.entity';
import { DonationMatch } from './entities/donation-match.entity';
import { Delivery } from './entities/delivery.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: Number(process.env.DATABASE_PORT) || 5432,
      username: process.env.DATABASE_USERNAME || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'postgres_password',
      database: process.env.DATABASE_NAME || 'abhub_db',
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV !== 'production',
      entities: [
        Organization,
        User,
        DonationListing,
        DonationItem,
        FoodRequest,
        DonationMatch,
        Delivery,
      ],
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'super-secret-jwt-key',
      signOptions: { expiresIn: '15m' },
    }),
    AccountsModule,
    OrganizationsModule,
    AuthModule,
    DonationsModule,
    RequestsModule,
    MatchingModule,
    LogisticsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
