import { Injectable } from '@nestjs/common';
import path from 'path';
import fs from 'fs';
import { db } from '@/database/index.js';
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
    // Verficamos si existe el directorio donde se guardaran las imagenes
    const save_dir = path.resolve(process.cwd(), 'assets', 'monitoreo');
    if (fs.existsSync(save_dir)) {
      fs.mkdirSync(save_dir);
    }

    // Guardar imagenes
    const _images: {
      idMonitoreo: number;
      archivo: string;
    }[] = [];
    for (const archivo of archivos) {
      fs.writeFileSync(
        path.resolve(save_dir, archivo.archivo.filename),
        archivo.archivo.buffer,
        'binary',
      );

      _images.push({
        idMonitoreo: id,
        archivo: archivo.archivo.filename,
      });
    }

    await db.insert(imagenesMonitoreo).values(_images);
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
  }

  public async monitoringList(lote_id?: number) {
    const [query] = await db
      .select()
      .from(monitoreo)
      .leftJoin(lotes, eq(lotes.id, monitoreo.idLote))
      .leftJoin(cultivos, eq(cultivos.id, lotes.idCultivo))
      .leftJoin(plagas, eq(plagas.id, monitoreo.idPlaga))
      .where(lote_id ? eq(lotes.id, lote_id) : eq(monitoreo.id, monitoreo.id));

    const {
      monitoreo: _monitoreo,
      lotes: _lote,
      cultivo: _cultivo,
      plagas: _plaga,
    } = query;

    const [_imagenes_monitoreo] = await db.select().from(imagenesMonitoreo);

    return {
      // Info del monitoreo
      id: _monitoreo.id,
      conteo: _monitoreo.conteo,
      observacion: _monitoreo.observacion,
      updateAt: _monitoreo.updateAt,

      // info del lote
      lote: {
        id: _lote!.id,
        nombre: _lote!.nombre,
        updateAt: _lote!.updateAt,

        // Info del cultivo
        cultivo: _cultivo,
      },

      // Info de la plaga
      plaga: _plaga,

      // Arreglo de imagenes
      imagenes: _imagenes_monitoreo,
    };
  }

  public getImageFile(nameFile: string) {
    const _path = path.resolve(process.cwd(), 'assets', 'monitoreo', nameFile);

    return fs.createReadStream(_path);
  }
}
