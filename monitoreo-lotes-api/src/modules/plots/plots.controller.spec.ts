import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PlotsController } from './plots.controller.js';
import { PlotsService } from './plots.service.js';

describe('PlotsController', () => {
  let controller: PlotsController;
  let service: {
    getGeoJsonFile: ReturnType<typeof vi.fn>;
    getGeoJsonMetadata: ReturnType<typeof vi.fn>;
    getPlotList: ReturnType<typeof vi.fn>;
    moveGeoJsonTo: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    service = {
      getGeoJsonFile: vi.fn(),
      getGeoJsonMetadata: vi.fn(),
      getPlotList: vi.fn(),
      moveGeoJsonTo: vi.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [PlotsController],
      providers: [{ provide: PlotsService, useValue: service }],
    }).compile();

    controller = moduleRef.get(PlotsController);
  });

  it('TEST -> GET /plots/file', () => {
    const geojson = { type: 'FeatureCollection', features: [] };
    service.getGeoJsonFile.mockReturnValue(geojson);

    expect(controller.getPlotFile()).toBe(geojson);
  });

  it('TEST -> GET /plots/file/metadata', () => {
    const metadata = { size: 10 };
    service.getGeoJsonMetadata.mockReturnValue(metadata);

    expect(controller.getPlotMetadata()).toBe(metadata);
  });

  it('TEST -> GET /plots/list', async () => {
    const list = [{ id: 1, nombre: 'Lote 1' }];
    service.getPlotList.mockResolvedValue(list);

    await expect(controller.getPlotList()).resolves.toBe(list);
  });

  it('TEST -> PATCH /plots/location', () => {
    const moved = { type: 'FeatureCollection', features: [] };
    service.moveGeoJsonTo.mockReturnValue(moved);

    const result = controller.movePlots({ latitude: -34.6, longitude: -58.4 });

    expect(service.moveGeoJsonTo).toHaveBeenCalledWith(-34.6, -58.4);
    expect(result).toBe(moved);
  });
});
