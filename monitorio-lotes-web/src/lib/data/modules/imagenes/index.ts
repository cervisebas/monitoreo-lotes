import { MonitoringApi } from '@/lib/api';
import type { Monitoring } from '@/lib/api';
import { ImagenMonitoreoQuery } from '@/lib/database';

/**
 * Sincroniza las imágenes de los monitoreos.
 *
 * `GET /monitoring` sólo devuelve el nombre del archivo; el binario se pide a
 * `GET /monitoring/image/:name_file` y se guarda como `File` en la base local.
 * Debe ejecutarse después de `syncMonitoreos` por la clave foránea.
 */
export async function syncImagenes(monitorings: Monitoring[]): Promise<number> {
  let total = 0;

  for (const monitoring of monitorings) {
    // Los monitoreos sin plaga no se guardan, así que sus imágenes tampoco.
    if (!monitoring.plaga || monitoring.imagenes.length === 0) continue;

    // Un mismo monitoreo puede repetir el nombre del archivo: se descarga una
    // sola vez.
    const nombres = new Set(
      monitoring.imagenes.map((imagen) => imagen.archivo),
    );
    const descargas = await Promise.all(
      [...nombres].map((archivo) => descargarImagen(archivo)),
    );
    const archivos = descargas.filter(
      (archivo): archivo is File => archivo !== null,
    );

    if (archivos.length === 0) continue;

    await ImagenMonitoreoQuery.createMany(monitoring.id, archivos);
    total += archivos.length;
  }

  return total;
}

async function descargarImagen(nameFile: string): Promise<File | null> {
  try {
    return await MonitoringApi.getImageFile(nameFile);
  } catch {
    // Si una imagen no está disponible, el resto de la sincronización sigue.
    return null;
  }
}
