import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { configureDatabase } from '@/database/index.js';
import { initializeDatabase } from '@/database/migrate.js';
import { syncPlots } from './tasks/syncPlots.js';
import 'dotenv/config';
import { readFile } from 'node:fs/promises';

function localDatabaseConfig() {
  return process.env.DATABASE_URL ?? {
    host: process.env.DB_URL,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  };
}

async function bootstrap() {
  configureDatabase(localDatabaseConfig());
  await initializeDatabase();
  const plots = JSON.parse(
    await readFile(new URL('../assets/lotes.geojson', import.meta.url), 'utf8'),
  );
  await syncPlots(plots);

  const app = await NestFactory.create(AppModule);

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

  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
