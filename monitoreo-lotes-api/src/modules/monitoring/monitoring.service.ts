import { Injectable } from '@nestjs/common';
import { db } from '@/database/index.js';
import { getWorkerBindings } from '@/cloudflare-runtime.js';
import {
  cultivos,
  imagenesMonitoreo,
  lotes,
  monitoreo,
  plagas,
} from '@/database/schemas.js';
import { eq } from 'drizzle-orm';

@Injectable()
export class MonitoringService {
  public async saveMonitoring(
    id: number,
    id_lote: number,
    id_plaga: number,
    conteo: number,
    observacion: string,
    archivos: {
      id: number;
      archivo: Express.Multer.File;
    }[],
  ) {
    // Guardar imagenes
    const _images: {
      idMonitoreo: number;
      archivo: string;
    }[] = [];
    for (const archivo of archivos) {
      await getWorkerBindings().STORAGE.put(
        `monitoring/${encodeURIComponent(archivo.archivo.originalname)}`,
        archivo.archivo.buffer,
        { httpMetadata: { contentType: archivo.archivo.mimetype } },
      );

      _images.push({
        idMonitoreo: id,
        archivo: archivo.archivo.originalname,
      });
    }

    await db
      .insert(monitoreo)
      .values({
        id: id,
        idLote: id_lote,
        idPlaga: id_plaga,
        conteo: conteo,
        observacion: observacion,
      })
      .onConflictDoNothing({
        target: [monitoreo.id],
      });

    if (_images.length) {
      await db
        .insert(imagenesMonitoreo)
        .values(_images)
        .onConflictDoNothing({
          target: [imagenesMonitoreo.archivo, imagenesMonitoreo.idMonitoreo],
        });
    }
  }

  public async monitoringList(lote_id?: number) {
    const query = await db
      .select()
      .from(monitoreo)
      .leftJoin(lotes, eq(lotes.id, monitoreo.idLote))
      .leftJoin(cultivos, eq(cultivos.id, lotes.idCultivo))
      .leftJoin(plagas, eq(plagas.id, monitoreo.idPlaga))
      .where(lote_id !== undefined ? eq(lotes.id, lote_id) : undefined);

    return query.map(
      ({
        monitoreo: _monitoreo,
        lotes: _lotes,
        cultivo: _cultivo,
        plagas: _plagas,
      }) => ({
        id: _monitoreo.id,
        conteo: _monitoreo.conteo,
        observacion: _monitoreo.observacion,
        updateAt: _monitoreo.updateAt,

        lote: _lotes
          ? {
              id: _lotes.id,
              nombre: _lotes.nombre,
              updateAt: _lotes.updateAt,
              cultivo: _cultivo,
            }
          : null,

        plaga: _plagas,
      }),
    );
  }

  public async getImageFile(nameFile: string) {
    const object = await getWorkerBindings().STORAGE.get(
      `monitoring/${encodeURIComponent(nameFile)}`,
    );
    if (!object) return null;
    return {
      body: await object.arrayBuffer(),
      contentType: object.httpMetadata?.contentType ?? 'application/octet-stream',
    };
  }
}
