import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlotFeatureCollection } from './interfaces/PlotGeoJson.js';

const fsMocks = vi.hoisted(() => ({
  readFileSync: vi.fn(),
  statSync: vi.fn(),
  writeFileSync: vi.fn(),
}));

const dbMocks = vi.hoisted(() => ({
  select: vi.fn(),
}));

vi.mock('fs', () => ({
  default: fsMocks,
  ...fsMocks,
}));

vi.mock('@/database/index.js', () => ({
  db: dbMocks,
}));

import { PlotsService } from './plots.service.js';

const geojsonPath = path.resolve(process.cwd(), 'assets', 'lotes.geojson');

const sampleGeoJson: PlotFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { id: 1, nombre: 'Lote 1', cultivo: 'Soja' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [0, 0],
            [2, 0],
            [2, 2],
            [0, 2],
            [0, 0],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { id: 2, nombre: 'Lote 2', cultivo: 'Maíz' },
      geometry: {
        type: 'MultiPolygon',
        coordinates: [
          [
            [
              [10, 10],
              [12, 10],
              [12, 12],
              [10, 12],
              [10, 10],
            ],
          ],
        ],
      },
    },
  ],
};

describe('PlotsService', () => {
  let service: PlotsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new PlotsService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('TEST -> getGeoJsonFile', () => {
    it('TEST -> devuelve el contenido del archivo GeoJSON', () => {
      fsMocks.readFileSync.mockReturnValue(JSON.stringify(sampleGeoJson));

      const result = service.getGeoJsonFile();

      expect(fsMocks.readFileSync).toHaveBeenCalledWith(geojsonPath, 'utf-8');
      expect(result).toEqual(sampleGeoJson);
    });
  });

  describe('TEST -> getGeoJsonMetadata', () => {
    it('TEST -> devuelve los metadatos del GeoJSON', () => {
      const birthtime = new Date('2026-01-01T00:00:00Z');
      const mtime = new Date('2026-02-01T00:00:00Z');
      fsMocks.statSync.mockReturnValue({
        size: 2048,
        birthtime,
        mtime,
      });

      const result = service.getGeoJsonMetadata();

      expect(fsMocks.statSync).toHaveBeenCalledWith(geojsonPath);
      expect(result).toEqual({
        size: 2048,
        createdAt: birthtime,
        modifiedAt: mtime,
      });
    });
  });

  describe('TEST -> moveGeoJsonTo', () => {
    it('TEST -> centra todo los lotes a la ubicacion recibida', () => {
      fsMocks.readFileSync.mockReturnValue(JSON.stringify(sampleGeoJson));

      const moved = service.moveGeoJsonTo(10, 20);

      // Bounding box original: longitud [0, 12], latitud [0, 12] -> centro (6, 6).
      // Delta: longitud +14, latitud +4.
      expect(moved.features[0].geometry?.coordinates).toEqual([
        [
          [14, 4],
          [16, 4],
          [16, 6],
          [14, 6],
          [14, 4],
        ],
      ]);
      // MultiPolygon: longitud [10, 12], latitud [10, 12].
      expect(moved.features[1].geometry?.coordinates).toEqual([
        [
          [
            [24, 14],
            [26, 14],
            [26, 16],
            [24, 16],
            [24, 14],
          ],
        ],
      ]);
      expect(moved.features[0].properties).toEqual(
        sampleGeoJson.features[0].properties,
      );
    });
  });

  describe('TEST -> getPlotList', () => {
    it('TEST -> Devuelve toda la lista de lotes', () => {
      const expected = Promise.resolve([{ id: 1, nombre: 'Lote 1' }]);
      const from = vi.fn().mockReturnValue(expected);
      dbMocks.select.mockReturnValue({ from });

      const result = service.getPlotList();

      expect(dbMocks.select).toHaveBeenCalledTimes(1);
      expect(from).toHaveBeenCalledTimes(1);
      expect(result).toBe(expected);
    });
  });
});
