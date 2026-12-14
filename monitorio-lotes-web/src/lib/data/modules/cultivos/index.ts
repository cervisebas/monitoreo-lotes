import type { Monitoring, Plot, PlotFeatureCollection } from '@/lib/api';
import { CultivoQuery } from '@/lib/database';
import type { NuevoCultivo } from '@/lib/database';

/**
 * Sincroniza los cultivos en la base local.
 *
 * La API no expone un endpoint de cultivos: se derivan del GeoJSON de los
 * lotes (`properties.cultivo` + `idCultivo` de `/plots/list`) y del detalle de
 * los monitoreos (`lote.cultivo`).
 */
export async function syncCultivos(
  plots: Plot[],
  geoJson: PlotFeatureCollection,
  monitorings: Monitoring[],
): Promise<number> {
  const cultivos = buildCultivos(plots, geoJson, monitorings);

  await CultivoQuery.createMany(cultivos);

  return cultivos.length;
}

function buildCultivos(
  plots: Plot[],
  geoJson: PlotFeatureCollection,
  monitorings: Monitoring[],
): NuevoCultivo[] {
  const cultivos = new Map<number, NuevoCultivo>();
  const plotsById = new Map(plots.map((plot) => [plot.id, plot]));

  // `GET /plots/list` sólo trae `idCultivo`; el nombre del cultivo está en las
  // propiedades del GeoJSON.
  for (const feature of geoJson.features) {
    const plot = plotsById.get(feature.properties.id);

    if (!plot) continue;

    cultivos.set(plot.idCultivo, {
      id: plot.idCultivo,
      nombre: feature.properties.cultivo,
      updateAt: plot.updateAt,
    });
  }

  // El detalle de monitoreo también incluye el cultivo del lote.
  for (const monitoring of monitorings) {
    const cultivo = monitoring.lote?.cultivo;

    if (!cultivo) continue;

    cultivos.set(cultivo.id, {
      id: cultivo.id,
      nombre: cultivo.nombre,
      updateAt: cultivo.updateAt,
    });
  }

  // Lotes cuyo cultivo no aparezca en ninguna respuesta.
  for (const plot of plots) {
    if (cultivos.has(plot.idCultivo)) continue;

    cultivos.set(plot.idCultivo, {
      id: plot.idCultivo,
      nombre:
        plot.idCultivo === 0 ? 'Sin cultivo' : `Cultivo ${plot.idCultivo}`,
      updateAt: plot.updateAt,
    });
  }

  return [...cultivos.values()];
}
