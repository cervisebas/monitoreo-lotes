import type { Monitoring } from '@/lib/api';
import { MonitoreoQuery } from '@/lib/database';
import type { NuevoMonitoreo } from '@/lib/database';
import { updateNotSync } from './updateNotSync';

/**
 * Sincroniza los monitoreos desde `GET /monitoring`.
 *
 * Se omiten los monitoreos sin plaga, ya que `idPlaga` es obligatorio en la
 * tabla local.
 */
export async function syncMonitoreos(
  monitorings: Monitoring[],
): Promise<number> {
  const monitoreos: NuevoMonitoreo[] = [];

  for (const monitoring of monitorings) {
    if (!monitoring.plaga) continue;

    monitoreos.push({
      id: BigInt(monitoring.id),
      idLote: monitoring.lote.id,
      idPlaga: monitoring.plaga.id,
      conteo: monitoring.conteo,
      observacion: monitoring.observacion,
      updateAt: monitoring.updateAt,
      synchronized: true,
    });
  }

  await MonitoreoQuery.createMany(monitoreos);
  await updateNotSync();

  return monitoreos.length;
}
