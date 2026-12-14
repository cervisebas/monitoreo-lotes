import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { handleAsNodeRequest } from 'cloudflare:node';
import { AppModule } from './app.module.js';
import { configureDatabase } from './database/index.js';
import { configureWorkerBindings, type WorkerBindings } from './cloudflare-runtime.js';
import { syncPlots } from './tasks/syncPlots.js';

const port = 8787;
let startup: Promise<void> | undefined;

async function bootstrap(bindings: WorkerBindings) {
  configureWorkerBindings(bindings);
  configureDatabase(bindings.HYPERDRIVE.connectionString);

  const assetResponse = await bindings.STATIC_ASSETS.fetch(
    new Request('https://assets/lotes.geojson'),
  );
  if (!assetResponse.ok) throw new Error('No se pudo cargar assets/lotes.geojson');
  const plots = await assetResponse.json();

  if (!(await bindings.STORAGE.get('plots/lotes.geojson'))) {
    await bindings.STORAGE.put('plots/lotes.geojson', JSON.stringify(plots), {
      httpMetadata: { contentType: 'application/geo+json' },
    });
  }

  await syncPlots(plots);

  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] });
  await app.listen(port, '0.0.0.0');
}

export default {
  async fetch(request: Request, bindings: WorkerBindings) {
    startup ??= bootstrap(bindings).catch((error) => {
      startup = undefined;
      throw error;
    });
    await startup;
    return handleAsNodeRequest(port, request);
  },
};
