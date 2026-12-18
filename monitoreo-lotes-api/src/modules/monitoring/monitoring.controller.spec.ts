import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CreateMonitoringBody } from './interfaces/CreateMonitoringBody.js';
import { MonitoringController } from './monitoring.controller.js';
import { MonitoringService } from './monitoring.service.js';

function fakeFile(originalname: string) {
  return { originalname } as Express.Multer.File;
}

describe('MonitoringController', () => {
  let controller: MonitoringController;
  let service: {
    saveMonitoring: ReturnType<typeof vi.fn>;
    monitoringList: ReturnType<typeof vi.fn>;
    getImageFile: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    service = {
      saveMonitoring: vi.fn().mockResolvedValue(undefined),
      monitoringList: vi.fn(),
      getImageFile: vi.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [MonitoringController],
      providers: [{ provide: MonitoringService, useValue: service }],
    }).compile();

    controller = moduleRef.get(MonitoringController);
  });

  describe('TEST -> createMonitoring', () => {
    it('TEST -> Con datos', async () => {
      const file1 = fakeFile('foto-1.jpg');
      const file2 = fakeFile('foto-2.jpg');
      const body = {
        id: 1,
        id_lote: 3,
        id_plaga: 5,
        conteo: 7,
        observacion: 'observación',
        archivos: JSON.stringify([
          { id: 11, archivo: 'foto-1.jpg' },
          { id: 12, archivo: 'foto-2.jpg' },
        ]),
      } as unknown as CreateMonitoringBody;

      await controller.createMonitoring([file1, file2], body);

      expect(service.saveMonitoring).toHaveBeenCalledWith(
        1,
        3,
        5,
        7,
        'observación',
        [
          { id: 11, archivo: file1 },
          { id: 12, archivo: file2 },
        ],
      );
    });

    it('TEST -> Sin datos', async () => {
      const body = {
        id: 1,
        id_lote: 3,
        id_plaga: 5,
        conteo: 0,
        observacion: '',
        archivos: JSON.stringify([]),
      } as unknown as CreateMonitoringBody;

      await controller.createMonitoring([], body);

      expect(service.saveMonitoring).toHaveBeenCalledWith(1, 3, 5, 0, '', []);
    });
  });

  describe('TEST -> getAllList', () => {
    it('TEST -> Retorno de lista de monitoreos', async () => {
      const list = [{ id: 1 }];
      service.monitoringList.mockResolvedValue(list);

      await expect(controller.getAllList()).resolves.toBe(list);
      expect(service.monitoringList).toHaveBeenCalledWith();
    });
  });

  describe('TEST -> getMonitoringListWithPlotId', () => {
    it('TEST -> Obtener lista de monitoreos por ID de lote', async () => {
      const list = [{ id: 1 }];
      service.monitoringList.mockResolvedValue(list);

      await expect(controller.getMonitoringListWithPlotId('42')).resolves.toBe(
        list,
      );
      expect(service.monitoringList).toHaveBeenCalledWith(42);
    });
  });

  describe('TEST -> getImageFile', () => {
    it('TEST -> Endpoint que devuelve una imagen almacenada de los monitoreos', () => {
      const stream = { pipe: vi.fn() };
      const res = {};
      service.getImageFile.mockReturnValue(stream);

      controller.getImageFile(res as never, 'foto.jpg');

      expect(service.getImageFile).toHaveBeenCalledWith('foto.jpg');
      expect(stream.pipe).toHaveBeenCalledWith(res);
    });
  });
});
