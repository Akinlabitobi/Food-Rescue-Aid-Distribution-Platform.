"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    // Global prefix for all API routes
    app.setGlobalPrefix('api');
    // Global validation pipe with whitelist enabled
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    // CORS configuration for Next.js frontend
    app.enableCors({
        origin: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        allowedHeaders: 'Content-Type, Authorization',
        credentials: true,
    });
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('PORT') || 5000;
    await app.listen(port);
    console.log(`🚀 AB-HUB API running on http://localhost:${port}`);
}
bootstrap().catch(err => {
    console.error('❌ Failed to start application:', err);
    process.exit(1);
});
