import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const fsMocks = vi.hoisted(() => ({
  existsSync: vi.fn(),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn(),
  createReadStream: vi.fn(),
}));

const dbMocks = vi.hoisted(() => ({
  insert: vi.fn(),
  select: vi.fn(),
}));

vi.mock('fs', () => ({
  default: fsMocks,
  ...fsMocks,
}));

vi.mock('@/database/index.js', () => ({
  db: dbMocks,
}));

import { imagenesMonitoreo, monitoreo } from '@/database/schemas.js';
import { MonitoringService } from './monitoring.service.js';

const monitoringDir = path.resolve(process.cwd(), 'assets', 'monitoreo');

function createInsertMocks() {
  const onConflictDoNothing = vi.fn().mockResolvedValue(undefined);
  const values = vi.fn().mockReturnValue({ onConflictDoNothing });
  const insert = vi.fn().mockReturnValue({ values });

  return { insert, values, onConflictDoNothing };
}

function mockSelectResult(rows: unknown[]) {
  const chain = {
    leftJoin: vi.fn(),
    where: vi.fn().mockResolvedValue(rows),
  };
  chain.leftJoin.mockReturnValue(chain);
  const from = vi.fn().mockReturnValue(chain);
  dbMocks.select.mockReturnValue({ from });

  return { from, chain };
}

function fakeFile(originalname: string, content: string) {
  return {
    originalname,
    buffer: Buffer.from(content),
  } as Express.Multer.File;
}

describe('MonitoringService', () => {
  let service: MonitoringService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new MonitoringService();
    fsMocks.existsSync.mockReturnValue(true);
  });

  describe('TEST -> saveMonitoring', () => {
    it('TEST -> guarda un monitoreo y sus recursos', async () => {
      const { insert, values, onConflictDoNothing } = createInsertMocks();
      dbMocks.insert = insert;
      const files = [
        {
          id: 11,
          archivo: fakeFile('foto-1.jpg', 'contenido-1'),
        },
        {
          id: 12,
          archivo: fakeFile('foto-2.jpg', 'contenido-2'),
        },
      ];

      await service.saveMonitoring(1, 3, 5, 7, 'observación', files);

      expect(fsMocks.writeFileSync).toHaveBeenCalledTimes(2);
      expect(fsMocks.writeFileSync).toHaveBeenNthCalledWith(
        1,
        path.resolve(monitoringDir, 'foto-1.jpg'),
        files[0].archivo.buffer,
        'binary',
      );
      expect(fsMocks.writeFileSync).toHaveBeenNthCalledWith(
        2,
        path.resolve(monitoringDir, 'foto-2.jpg'),
        files[1].archivo.buffer,
        'binary',
      );

      expect(insert).toHaveBeenNthCalledWith(1, monitoreo);
      expect(values).toHaveBeenNthCalledWith(1, {
        id: 1,
        idLote: 3,
        idPlaga: 5,
        conteo: 7,
        observacion: 'observación',
      });
      expect(onConflictDoNothing).toHaveBeenNthCalledWith(1, {
        target: [monitoreo.id],
      });

      expect(insert).toHaveBeenNthCalledWith(2, imagenesMonitoreo);
      expect(values).toHaveBeenNthCalledWith(2, [
        { idMonitoreo: 1, archivo: 'foto-1.jpg' },
        { idMonitoreo: 1, archivo: 'foto-2.jpg' },
      ]);
      expect(onConflictDoNothing).toHaveBeenNthCalledWith(2, {
        target: [imagenesMonitoreo.archivo, imagenesMonitoreo.idMonitoreo],
      });
    });

    it('TEST -> guarda un monitoreo pero sin imagenes', async () => {
      const { insert, values } = createInsertMocks();
      dbMocks.insert = insert;

      await service.saveMonitoring(1, 3, 5, 0, '', []);

      expect(insert).toHaveBeenCalledTimes(1);
      expect(insert).toHaveBeenCalledWith(monitoreo);
      expect(values).toHaveBeenCalledTimes(1);
      expect(fsMocks.writeFileSync).not.toHaveBeenCalled();
    });
  });

  describe('TEST -> monitoringList', () => {
    it('TEST -> Retorna toda la lista de monitoreos de todos los lotes', async () => {
      const updateAt = new Date('2026-01-01T00:00:00Z');
      const loteUpdateAt = new Date('2026-01-02T00:00:00Z');
      const cultivo = { id: 2, nombre: 'Soja' };
      const plaga = { id: 5, nombre: 'Chinche' };
      const { chain } = mockSelectResult([
        {
          monitoreo: {
            id: 1,
            conteo: 7,
            observacion: 'observación',
            updateAt,
          },
          lotes: {
            id: 3,
            nombre: 'Lote 3',
            updateAt: loteUpdateAt,
          },
          cultivo,
          plagas: plaga,
        },
        {
          monitoreo: {
            id: 2,
            conteo: 0,
            observacion: '',
            updateAt,
          },
          lotes: null,
          cultivo: null,
          plagas: null,
        },
      ]);

      const result = await service.monitoringList();

      expect(chain.where).toHaveBeenCalledWith(undefined);
      expect(result).toEqual([
        {
          id: 1,
          conteo: 7,
          observacion: 'observación',
          updateAt,
          lote: {
            id: 3,
            nombre: 'Lote 3',
            updateAt: loteUpdateAt,
            cultivo,
          },
          plaga,
        },
        {
          id: 2,
          conteo: 0,
          observacion: '',
          updateAt,
          lote: null,
          plaga: null,
        },
      ]);
    });

    it('TEST -> Retorna la lista de monitoreos de un lote especifico', async () => {
      const { chain } = mockSelectResult([]);

      await service.monitoringList(42);

      expect(chain.where).toHaveBeenCalledWith(expect.anything());
    });
  });

  describe('TEST -> getImageFile', () => {
    it('TEST -> Retorna una imagen almacenada recibiendo su nombre', () => {
      const stream = { pipe: vi.fn() };
      fsMocks.createReadStream.mockReturnValue(stream);

      const result = service.getImageFile('foto.jpg');

      expect(fsMocks.createReadStream).toHaveBeenCalledWith(
        path.resolve(monitoringDir, 'foto.jpg'),
      );
      expect(result).toBe(stream);
    });
  });
});
