import { Monitoring, MonitoringImage } from '../interfaces';
import mimo from 'mime-types';

type MonitoringResponse = Monitoring | Monitoring[];

export function normalizeList(data: MonitoringResponse): Monitoring[] {
  if (!data) {
    return [];
  }

  const list = Array.isArray(data) ? data : [data];

  return list.map((monitoring) => ({
    ...monitoring,
    imagenes: normalizeImages(monitoring.imagenes),
  }));
}

export function normalizeImages(
  images: MonitoringImage[] | MonitoringImage | null | undefined,
): MonitoringImage[] {
  if (!images) {
    return [];
  }

  return Array.isArray(images) ? images : [images];
}

/**
 * Resuelve el MIME de una imagen: usa el `Content-Type` de la respuesta si es
 * una imagen y, si no viene, lo deduce de la extensión del archivo.
 *
 * La API sirve las imágenes con un stream que no define `Content-Type`, por eso
 * el respaldo por extensión.
 */
export function resolveMimeType(
  fileName: string,
  contentType: unknown,
): string {
  const header =
    typeof contentType === 'string'
      ? contentType.split(';')[0].trim().toLowerCase()
      : '';

  if (header.startsWith('image/')) {
    return header;
  }

  return mimo.lookup(fileName) || 'application/octet-stream';
}
