// Simple test to verify Node.js and dependencies work
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  console.log('NestJS app created successfully!');
  await app.close();
}

bootstrap().catch(err => {
  console.error('Failed to create app:', err);
  process.exit(1);
});
