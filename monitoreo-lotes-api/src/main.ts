import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { initializeDatabase } from '@/database/migrate.js';
import { syncPlots } from './tasks/syncPlots.js';
import { readFileSync } from 'node:fs';

async function bootstrap() {
  await initializeDatabase();
  await syncPlots();

  const app = await NestFactory.create(AppModule, {
    httpsOptions: {
      key: readFileSync(process.env.HTTPS_KEY_PATH ?? '/certs/localhost-key.pem'),
      cert: readFileSync(process.env.HTTPS_CERT_PATH ?? '/certs/localhost.pem'),
    },
  });

  // Permite que el frontend consuma la API mediante HTTPS.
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

  await app.listen(process.env.PORT ?? 3001, '0.0.0.0');
}
await bootstrap();
