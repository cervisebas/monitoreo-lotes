
import type { GeoJsonPosition, PlotFeature } from '@/lib/api';

type Ring = GeoJsonPosition[];

interface RingBounds {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
}

const EARTH_RADIUS = 6_371_000;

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

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [currentLongitude, currentLatitude] = ring[i];
    const [previousLongitude, previousLatitude] = ring[j];

    const crossesLatitude =
      currentLatitude > latitude !== previousLatitude > latitude;

    if (!crossesLatitude) continue;

    const intersectionLongitude =
      ((previousLongitude - currentLongitude) *
        (latitude - currentLatitude)) /
      (previousLatitude - currentLatitude) +
      currentLongitude;

    if (longitude < intersectionLongitude) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Convierte una coordenada a metros respecto del punto GPS.
 * Utiliza una proyección local equirectangular.
 */
function toLocalMeters(
  latitude: number,
  longitude: number,
  referenceLatitude: number,
  referenceLongitude: number,
): [number, number] {
  // const lat = (latitude * Math.PI) / 180;
  const refLat = (referenceLatitude * Math.PI) / 180;

  let deltaLongitude = longitude - referenceLongitude;

  // Normaliza diferencias de longitud para evitar saltos en el antimeridiano.
  deltaLongitude = ((deltaLongitude + 540) % 360) - 180;

  const deltaLatitude = latitude - referenceLatitude;

  return [
    EARTH_RADIUS *
    ((deltaLongitude * Math.PI) / 180) *
    Math.cos(refLat),
    EARTH_RADIUS * ((deltaLatitude * Math.PI) / 180),
  ];
}

/**
 * Calcula la distancia mínima desde el punto GPS hasta un segmento.
 */
function distanceToSegment(
  latitude: number,
  longitude: number,
  start: GeoJsonPosition,
  end: GeoJsonPosition,
): number {
  const [ax, ay] = toLocalMeters(
    start[1],
    start[0],
    latitude,
    longitude,
  );

  const [bx, by] = toLocalMeters(
    end[1],
    end[0],
    latitude,
    longitude,
  );

  const dx = bx - ax;
  const dy = by - ay;

  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(ax, ay);
  }

  // Proyección del origen sobre el segmento.
  const t = Math.max(
    0,
    Math.min(1, -(ax * dx + ay * dy) / lengthSquared),
  );

  const closestX = ax + t * dx;
  const closestY = ay + t * dy;

  return Math.hypot(closestX, closestY);
}

/**
 * Comprueba si el círculo de precisión intersecta un anillo.
 */
function isWithinRingAccuracy(
  latitude: number,
  longitude: number,
  ring: Ring,
  accuracy: number,
): boolean {
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;

    const distance = distanceToSegment(
      latitude,
      longitude,
      ring[i],
      ring[next],
    );

    if (distance <= accuracy) {
      return true;
    }
  }

  return false;
}

function isPointInPolygon(
  latitude: number,
  longitude: number,
  rings: Ring[],
  accuracy: number,
): boolean {
  const outerRing = rings[0];

  if (!outerRing || outerRing.length < 3) {
    return false;
  }

  // Primero comprueba si el punto está dentro del polígono.
  const bounds = getRingBounds(outerRing);

  const insideBounds =
    latitude >= bounds.minLatitude &&
    latitude <= bounds.maxLatitude &&
    longitude >= bounds.minLongitude &&
    longitude <= bounds.maxLongitude;

  if (
    insideBounds &&
    isPointInRing(latitude, longitude, outerRing)
  ) {
    const insideHole = rings
      .slice(1)
      .some((hole) => isPointInRing(latitude, longitude, hole));

    if (!insideHole) {
      return true;
    }
  }

  if (accuracy <= 0) {
    return false;
  }

  // Comprueba si el círculo de precisión alcanza algún borde.
  // Incluye tanto el perímetro exterior como los huecos.
  return rings.some((ring) =>
    isWithinRingAccuracy(latitude, longitude, ring, accuracy),
  );
}

/**
 * Indica si la ubicación GPS o su círculo de precisión
 * intersectan un lote.
 *
 * Contempla Polygon, MultiPolygon y huecos internos.
 *
 * @param latitude Latitud GPS.
 * @param longitude Longitud GPS.
 * @param plot Lote GeoJSON.
 * @param accuracy Precisión GPS en metros.
 */
export function isPointInsidePlot(
  latitude: number,
  longitude: number,
  plot: PlotFeature,
  accuracy = 0,
): boolean {
  const { geometry } = plot;

  const safeAccuracy =
    Number.isFinite(accuracy) ? Math.max(0, accuracy) : 0;

  if (geometry.type === 'Polygon') {
    return isPointInPolygon(
      latitude,
      longitude,
      geometry.coordinates,
      safeAccuracy,
    );
  }

  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some((polygon) =>
      isPointInPolygon(latitude, longitude, polygon, safeAccuracy),
    );
  }

  return false;
}
