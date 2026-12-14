/** Posición GeoJSON: [longitud, latitud]. */
export type GeoJsonPosition = [number, number];

/** Coordenadas de una geometría (posición, anillo, polígono o multipolígono). */
export type GeoJsonCoordinates = GeoJsonPosition | GeoJsonCoordinates[];

export interface PlotGeometry {
  type: 'Polygon' | 'MultiPolygon';
  coordinates: GeoJsonCoordinates;
}

export interface PlotFeature {
  type: 'Feature';
  properties: {
    id: number;
    nombre: string;
    cultivo: string;
    [key: string]: unknown;
  };
  geometry: PlotGeometry | null;
}

export interface PlotFeatureCollection {
  type: 'FeatureCollection';
  features: PlotFeature[];
}
