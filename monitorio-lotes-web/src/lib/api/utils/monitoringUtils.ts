import { Monitoring, MonitoringImage } from '../interfaces';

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
