"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const accounts_module_1 = require("./modules/accounts/accounts.module");
const organizations_module_1 = require("./modules/organizations/organizations.module");
const auth_module_1 = require("./modules/auth/auth.module");
const donations_module_1 = require("./modules/donations/donations.module");
const requests_module_1 = require("./modules/requests/requests.module");
const matching_module_1 = require("./modules/matching/matching.module");
const logistics_module_1 = require("./modules/logistics/logistics.module");
const organization_entity_1 = require("./modules/accounts/organization.entity");
const user_entity_1 = require("./modules/accounts/user.entity");
const donation_listing_entity_1 = require("./entities/donation-listing.entity");
const donation_item_entity_1 = require("./entities/donation-item.entity");
const food_request_entity_1 = require("./entities/food-request.entity");
const donation_match_entity_1 = require("./entities/donation-match.entity");
const delivery_entity_1 = require("./entities/delivery.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            typeorm_1.TypeOrmModule.forRoot({
                type: 'postgres',
                host: process.env.DATABASE_HOST || 'localhost',
                port: Number(process.env.DATABASE_PORT) || 5432,
                username: process.env.DATABASE_USERNAME || 'postgres',
                password: process.env.DATABASE_PASSWORD || 'postgres_password',
                database: process.env.DATABASE_NAME || 'abhub_db',
                synchronize: process.env.NODE_ENV !== 'production',
                logging: process.env.NODE_ENV !== 'production',
                entities: [
                    organization_entity_1.Organization,
                    user_entity_1.User,
                    donation_listing_entity_1.DonationListing,
                    donation_item_entity_1.DonationItem,
                    food_request_entity_1.FoodRequest,
                    donation_match_entity_1.DonationMatch,
                    delivery_entity_1.Delivery,
                ],
            }),
            jwt_1.JwtModule.register({
                global: true,
                secret: process.env.JWT_SECRET || 'super-secret-jwt-key',
                signOptions: { expiresIn: '15m' },
            }),
            accounts_module_1.AccountsModule,
            organizations_module_1.OrganizationsModule,
            auth_module_1.AuthModule,
            donations_module_1.DonationsModule,
            requests_module_1.RequestsModule,
            matching_module_1.MatchingModule,
            logistics_module_1.LogisticsModule,
        ],
        controllers: [],
        providers: [],
    })
], AppModule);
