import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { db } from '@/database/index.js';
import { lotes } from '@/database/schemas.js';
import { getWorkerBindings } from '@/cloudflare-runtime.js';
import type {
  GeoJsonCoordinates,
  GeoJsonPosition,
  PlotFeatureCollection,
} from './interfaces/PlotGeoJson.js';

@Injectable()
export class PlotsService {
  public async getGeoJsonFile(): Promise<PlotFeatureCollection> {
    try {
      const object = await getWorkerBindings().STORAGE.get('plots/lotes.geojson');
      if (!object) throw new Error('GeoJSON no está guardado en R2');
      return await object.json<PlotFeatureCollection>();
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('No se pudo leer el archivo');
    }
  }

  public async getGeoJsonMetadata() {
    try {
      const object = await getWorkerBindings().STORAGE.get('plots/lotes.geojson');
      if (!object) throw new Error('GeoJSON no está guardado en R2');

      return {
        size: object.size,
        createdAt: object.uploaded,
        modifiedAt: object.uploaded,
      };
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('No se pudo leer el archivo');
    }
  }

  /**
   * Traslada todos los polígonos del GeoJSON para que el centro de su
   * bounding box quede sobre la ubicación recibida, manteniendo la
   * disposición relativa original entre los lotes.
   */
  public async moveGeoJsonTo(latitude: number, longitude: number) {
    const geojson = await this.getGeoJsonFile();

    const positions: GeoJsonPosition[] = [];
    for (const feature of geojson.features) {
      if (!feature.geometry) continue;

      this.collectPositions(feature.geometry.coordinates, positions);
    }

    if (positions.length === 0) {
      throw new BadRequestException(
        'El archivo GeoJSON no contiene polígonos para mover',
      );
    }

    let minLatitude = Infinity;
    let maxLatitude = -Infinity;
    let minLongitude = Infinity;
    let maxLongitude = -Infinity;

    for (const [positionLongitude, positionLatitude] of positions) {
      minLongitude = Math.min(minLongitude, positionLongitude);
      maxLongitude = Math.max(maxLongitude, positionLongitude);
      minLatitude = Math.min(minLatitude, positionLatitude);
      maxLatitude = Math.max(maxLatitude, positionLatitude);
    }

    const deltaLongitude = longitude - (minLongitude + maxLongitude) / 2;
    const deltaLatitude = latitude - (minLatitude + maxLatitude) / 2;

    const moved: PlotFeatureCollection = {
      ...geojson,
      features: geojson.features.map((feature) => ({
        ...feature,
        geometry: feature.geometry
          ? {
              ...feature.geometry,
              coordinates: this.translateCoordinates(
                feature.geometry.coordinates,
                deltaLongitude,
                deltaLatitude,
              ),
            }
          : null,
      })),
    };

    try {
      await getWorkerBindings().STORAGE.put(
        'plots/lotes.geojson',
        JSON.stringify(moved, null, 2),
        { httpMetadata: { contentType: 'application/geo+json' } },
      );
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('No se pudo guardar el archivo');
    }

    return moved;
  }

  private isPosition(
    coordinates: GeoJsonCoordinates,
  ): coordinates is GeoJsonPosition {
    return (
      coordinates.length >= 2 &&
      typeof coordinates[0] === 'number' &&
      typeof coordinates[1] === 'number'
    );
  }

  private collectPositions(
    coordinates: GeoJsonCoordinates,
    positions: GeoJsonPosition[],
  ) {
    if (this.isPosition(coordinates)) {
      positions.push(coordinates);

      return;
    }

    for (const child of coordinates) {
      this.collectPositions(child, positions);
    }
  }

  private translateCoordinates(
    coordinates: GeoJsonCoordinates,
    deltaLongitude: number,
    deltaLatitude: number,
  ): GeoJsonCoordinates {
    if (this.isPosition(coordinates)) {
      return [
        this.roundCoordinate(coordinates[0] + deltaLongitude),
        this.roundCoordinate(coordinates[1] + deltaLatitude),
      ];
    }

    return coordinates.map((child) =>
      this.translateCoordinates(child, deltaLongitude, deltaLatitude),
    );
  }

  /** Mantiene la precisión original del archivo (~6 decimales). */
  private roundCoordinate(value: number) {
    return Number(value.toFixed(6));
  }

  public getPlotList() {
    return db.select().from(lotes);
  }
}
