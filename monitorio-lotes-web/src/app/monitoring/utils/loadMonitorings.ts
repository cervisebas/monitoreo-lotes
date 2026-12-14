import type { ImagenMonitoreo } from '@/lib/database/interfaces';
import { CultivoQuery } from '@/lib/database/queries/CultivoQuery';
import { ImagenMonitoreoQuery } from '@/lib/database/queries/ImagenMonitoreoQuery';
import { LoteQuery } from '@/lib/database/queries/LoteQuery';
import { MonitoreoQuery } from '@/lib/database/queries/MonitoreoQuery';
import { PlagaQuery } from '@/lib/database/queries/PlagaQuery';
import type { Cultivo } from '@/lib/database/schemas/cultivos';
import type { Lote } from '@/lib/database/schemas/lotes';
import type { Monitoreo } from '@/lib/database/schemas/monitoreo';
import type { Plaga } from '@/lib/database/schemas/plagas';
import type { DatabaseId } from '@/lib/database/utils/id';
import { ensureDatabaseReady } from './ensureDatabaseReady';
import { getMonitoringTimestamp } from './formatMonitoringDate';

/** Datos mínimos de un monitoreo para mostrarlo en la lista. */
export type MonitoringOverview = {
  monitoreo: Monitoreo;
  lote: Lote | undefined;
  cultivo: Cultivo | undefined;
  plaga: Plaga | undefined;
};

/** Monitoreo con todos los datos necesarios para el panel de detalle. */
export type MonitoringDetails = MonitoringOverview & {
  imagenes: ImagenMonitoreo[];
};

/** Monitoreos de un lote junto con los datos del lote. */
export type LoteMonitoringOverview = {
  lote: Lote | undefined;
  cultivo: Cultivo | undefined;
  items: MonitoringOverview[];
};

type LoadMonitoringsOptions = {
  /** Si se indica, solo se traen los monitoreos en ese estado. */
  synchronized?: boolean;
  /** Si se indica, solo se traen los monitoreos del lote. */
  idLote?: number;
};

/** Carga los monitoreos locales y completa sus datos relacionados. */
async function getMonitorings({
  synchronized,
  idLote,
}: LoadMonitoringsOptions): Promise<MonitoringOverview[]> {
  await ensureDatabaseReady();

  const monitoreosQuery =
    idLote !== undefined
      ? MonitoreoQuery.getByLoteId(idLote)
      : MonitoreoQuery.getAll(synchronized);

  const [monitoreos, lotes, cultivos, plagas] = await Promise.all([
    monitoreosQuery,
    LoteQuery.getAll(),
    CultivoQuery.getAll(),
    PlagaQuery.getAll(),
  ]);

  const lotesById = new Map(lotes.map((lote) => [Number(lote.id), lote]));
  const cultivosById = new Map(
    cultivos.map((cultivo) => [Number(cultivo.id), cultivo]),
  );
  const plagasById = new Map(plagas.map((plaga) => [Number(plaga.id), plaga]));

  return monitoreos
    .map((monitoreo) => {
      const lote = lotesById.get(Number(monitoreo.idLote));

      return {
        monitoreo,
        lote,
        cultivo: lote ? cultivosById.get(Number(lote.idCultivo)) : undefined,
        plaga: plagasById.get(Number(monitoreo.idPlaga)),
      };
    })
    .sort(
      (a, b) =>
        getMonitoringTimestamp(b.monitoreo.updateAt) -
        getMonitoringTimestamp(a.monitoreo.updateAt),
    );
}

/** Carga los monitoreos que todavía no se subieron al servidor. */
export async function getPendingMonitorings(): Promise<MonitoringOverview[]> {
  return getMonitorings({ synchronized: false });
}

/** Carga todos los monitoreos de un lote, sincronizados o pendientes. */
export async function getMonitoringsByLote(
  idLote: number,
): Promise<LoteMonitoringOverview> {
  const [lote, items] = await Promise.all([
    LoteQuery.getById(idLote),
    getMonitorings({ idLote }),
  ]);
  const cultivo = lote ? await CultivoQuery.getById(lote.idCultivo) : undefined;

  return { lote, cultivo, items };
}

/** Carga un monitoreo completo, incluidas sus imágenes locales. */
export async function getMonitoringDetails(
  id: DatabaseId,
): Promise<MonitoringDetails | null> {
  await ensureDatabaseReady();

  const monitoreo = await MonitoreoQuery.getById(id);

  if (!monitoreo) {
    return null;
  }

  const [lote, plaga, imagenes] = await Promise.all([
    LoteQuery.getById(monitoreo.idLote),
    PlagaQuery.getById(monitoreo.idPlaga),
    ImagenMonitoreoQuery.getByMonitoreo(id),
  ]);
  const cultivo = lote ? await CultivoQuery.getById(lote.idCultivo) : undefined;

  return { monitoreo, lote, cultivo, plaga, imagenes };
}
