import type { Plot } from '@/lib/api';
import { LoteQuery } from '@/lib/database';
import type { NuevoLote } from '@/lib/database';

/** Sincroniza los lotes desde `GET /plots/list`. */
export async function syncLotes(plots: Plot[]): Promise<number> {
  const lotes: NuevoLote[] = plots.map((plot) => ({
    id: plot.id,
    nombre: plot.nombre,
    idCultivo: plot.idCultivo,
    updateAt: plot.updateAt,
  }));

  await LoteQuery.createMany(lotes);

  return lotes.length;
}
