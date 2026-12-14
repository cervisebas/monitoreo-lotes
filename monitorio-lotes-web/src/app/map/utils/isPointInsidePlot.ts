import type { GeoJsonPosition, PlotFeature } from '@/lib/api';

type Ring = GeoJsonPosition[];

interface RingBounds {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
}

function getRingBounds(ring: Ring): RingBounds {
  let minLatitude = Infinity;
  let maxLatitude = -Infinity;
  let minLongitude = Infinity;
  let maxLongitude = -Infinity;

  for (const [longitude, latitude] of ring) {
    minLatitude = Math.min(minLatitude, latitude);
    maxLatitude = Math.max(maxLatitude, latitude);
    minLongitude = Math.min(minLongitude, longitude);
    maxLongitude = Math.max(maxLongitude, longitude);
  }

  return { minLatitude, maxLatitude, minLongitude, maxLongitude };
}

function isPointInRing(
  latitude: number,
  longitude: number,
  ring: Ring,
): boolean {
  let inside = false;

  // Algoritmo de ray casting: cuenta los cruces del rayo horizontal con el anillo.
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [currentLongitude, currentLatitude] = ring[i];
    const [previousLongitude, previousLatitude] = ring[j];

    const crossesLatitude =
      currentLatitude > latitude !== previousLatitude > latitude;

    if (!crossesLatitude) {
      continue;
    }

    const intersectionLongitude =
      ((previousLongitude - currentLongitude) * (latitude - currentLatitude)) /
        (previousLatitude - currentLatitude) +
      currentLongitude;

    if (longitude < intersectionLongitude) {
      inside = !inside;
    }
  }

  return inside;
}

function isPointInPolygon(
  latitude: number,
  longitude: number,
  rings: Ring[],
): boolean {
  const outerRing = rings[0];

  if (!outerRing || outerRing.length < 3) {
    return false;
  }

  // Descarta rápido los puntos que están fuera del rectángulo del lote.
  const bounds = getRingBounds(outerRing);

  if (
    latitude < bounds.minLatitude ||
    latitude > bounds.maxLatitude ||
    longitude < bounds.minLongitude ||
    longitude > bounds.maxLongitude
  ) {
    return false;
  }

  if (!isPointInRing(latitude, longitude, outerRing)) {
    return false;
  }

  // Los anillos siguientes representan huecos dentro del lote.
  return !rings
    .slice(1)
    .some((hole) => isPointInRing(latitude, longitude, hole));
}

/**
 * Indica si una coordenada cae dentro de un lote, contemplando polígonos,
 * multipolígonos y huecos internos.
 */
export function isPointInsidePlot(
  latitude: number,
  longitude: number,
  plot: PlotFeature,
): boolean {
  const { geometry } = plot;

  if (geometry.type === 'Polygon') {
    return isPointInPolygon(latitude, longitude, geometry.coordinates);
  }

  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some((polygon) =>
      isPointInPolygon(latitude, longitude, polygon),
    );
  }

  return false;
}
