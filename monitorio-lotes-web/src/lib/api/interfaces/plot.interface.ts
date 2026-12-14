/**
 * Tipos de la API de lotes (`/plots`).
 */

/** Posición GeoJSON: [longitud, latitud]. */
export type GeoJsonPosition = [number, number];

/** Geometría de un lote (la API sólo devuelve polígonos). */
export interface PlotPolygonGeometry {
  type: 'Polygon';
  coordinates: GeoJsonPosition[][];
}

export interface PlotMultiPolygonGeometry {
  type: 'MultiPolygon';
  coordinates: GeoJsonPosition[][][];
}

export type PlotGeometry = PlotPolygonGeometry | PlotMultiPolygonGeometry;

/** Propiedades incluidas en cada feature del archivo GeoJSON. */
export interface PlotProperties {
  id: number;
  nombre: string;
  cultivo: string;
}

/** Feature GeoJSON de un lote. */
export interface PlotFeature {
  type: 'Feature';
  properties: PlotProperties;
  geometry: PlotGeometry;
}

/** Respuesta de `GET /plots/file`. */
export interface PlotFeatureCollection {
  type: 'FeatureCollection';
  features: PlotFeature[];
}

/** Respuesta de `GET /plots/file/metadata`. */
export interface PlotFileMetadata {
  size: number;
  createdAt: string;
  modifiedAt: string;
}

/** Lote devuelto por `GET /plots/list`. */
export interface Plot {
  id: number;
  nombre: string;
  idCultivo: number;
  updateAt: string;
}
