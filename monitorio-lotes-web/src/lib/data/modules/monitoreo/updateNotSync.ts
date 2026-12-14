import { MonitoringApi } from '@/lib/api';
import { ImagenMonitoreoQuery, MonitoreoQuery } from '@/lib/database';

export async function updateNotSync() {
  const notSyncMonitoring = await MonitoreoQuery.getAll(false);
  const tasks: Promise<void>[] = [];

  for (const monitoring of notSyncMonitoring) {
    const images = await ImagenMonitoreoQuery.getByMonitoreo(monitoring.id);

    tasks.push(
      MonitoringApi.create({
        id: monitoring.id,
        id_lote: monitoring.idLote,
        id_plaga: monitoring.idPlaga,
        conteo: monitoring.conteo,
        observacion: monitoring.observacion,
        archivos: images.map((image) => ({
          id: image.idMonitoreo,
          archivo: image.archivo,
        })),
      }).then(async () => {
        await MonitoreoQuery.update(monitoring.id, { synchronized: true });
      }),
    );
  }

  await Promise.all(tasks);
}
