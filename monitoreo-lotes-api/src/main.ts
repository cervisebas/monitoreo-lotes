import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { initializeDatabase } from '@/database/migrate.js';
import { syncPlots } from './tasks/syncPlots.js';

async function bootstrap() {
  await initializeDatabase();
  await syncPlots();

  const app = await NestFactory.create(AppModule);

  // Permite que el frontend (por ejemplo http://localhost:3000) consuma la API.
  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
