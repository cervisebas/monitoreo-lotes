import { InfestationsApi, MonitoringApi, PlotsApi } from '@/lib/api';
import { dbReady } from '@/lib/database';
import {
  syncCultivos,
  syncImagenes,
  syncLotes,
  syncMonitoreos,
  syncPlagas,
} from './modules';

export type SyncDatabaseResult = {
  cultivos: number;
  lotes: number;
  plagas: number;
  monitoreos: number;
  imagenes: number;
};

let syncPromise: Promise<SyncDatabaseResult> | null = null;

export function syncDatabase(): Promise<SyncDatabaseResult> {
  syncPromise ??= runSync().catch((error: unknown) => {
    syncPromise = null;
    throw error;
  });

  return syncPromise;
}

async function runSync(): Promise<SyncDatabaseResult> {
  await dbReady;

  const [plots, geoJson, infestations, monitorings] = await Promise.all([
    PlotsApi.getList(),
    PlotsApi.getGeoJson(),
    InfestationsApi.getList(),
    MonitoringApi.getAll(),
  ]);

  const cultivos = await syncCultivos(plots, geoJson, monitorings);
  const plagas = await syncPlagas(infestations);
  const lotes = await syncLotes(plots);
  const monitoreos = await syncMonitoreos(monitorings);
  const imagenes = await syncImagenes(monitorings);

  return { cultivos, lotes, plagas, monitoreos, imagenes };
}
