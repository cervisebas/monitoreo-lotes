import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import path from 'path';
import fs from 'fs';
import { db } from '@/database/index.js';
import { lotes } from '@/database/schemas.js';
import type {
  GeoJsonCoordinates,
  GeoJsonPosition,
  PlotFeatureCollection,
} from './interfaces/PlotGeoJson.js';

@Injectable()
export class PlotsService {
  private readonly filePath = path.resolve(
    process.cwd(),
    'assets',
    'lotes.geojson',
  );

  public getGeoJsonFile(): PlotFeatureCollection {
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');

      return JSON.parse(data);
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('No se pudo leer el archivo');
    }
  }

  public getGeoJsonMetadata() {
    try {
      const stats = fs.statSync(this.filePath);

      return {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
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
  public moveGeoJsonTo(latitude: number, longitude: number) {
    const geojson = this.getGeoJsonFile();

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
      fs.writeFileSync(this.filePath, JSON.stringify(moved, null, 2), 'utf-8');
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
