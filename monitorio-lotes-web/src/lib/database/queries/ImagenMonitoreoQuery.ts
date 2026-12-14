import { and, eq, sql } from 'drizzle-orm';
import { db } from '../client';
import {
  ImagenesMonitoreoSchema,
  type ImagenMonitoreoRow,
  type NuevaImagenMonitoreoRow,
} from '../schemas';
import type { ImagenMonitoreo } from '../interfaces';

/** El driver libsql devuelve los BLOB como `ArrayBuffer`. */
function toBytes(value: Uint8Array | ArrayBuffer): Uint8Array<ArrayBuffer> {
  // Copia explícita: garantiza un buffer compatible con `BlobPart`.
  return new Uint8Array(value);
}

function toImagenMonitoreo(row: ImagenMonitoreoRow): ImagenMonitoreo {
  return {
    idMonitoreo: row.idMonitoreo,
    nombre: row.nombre,
    tipo: row.tipo,
    archivo: new File([toBytes(row.archivo)], row.nombre, {
      type: row.tipo,
    }),
    updateAt: row.updateAt,
  };
}

async function toRow(
  idMonitoreo: number,
  archivo: File,
): Promise<NuevaImagenMonitoreoRow> {
  const bytes = new Uint8Array(await archivo.arrayBuffer());

  return {
    idMonitoreo: idMonitoreo,
    nombre: archivo.name,
    tipo: archivo.type,
    archivo: bytes,
    updateAt: new Date().toISOString(),
  };
}

export class ImagenMonitoreoQuery {
  /** Obtiene las imágenes de un monitoreo como `File`. */
  public static async getByMonitoreo(
    idMonitoreo: number,
  ): Promise<ImagenMonitoreo[]> {
    const rows = await db
      .select()
      .from(ImagenesMonitoreoSchema)
      .where(eq(ImagenesMonitoreoSchema.idMonitoreo, idMonitoreo))
      .orderBy(ImagenesMonitoreoSchema.nombre);

    return rows.map(toImagenMonitoreo);
  }

  /** Guarda un `File` asociado a un monitoreo (reemplaza si ya existe). */
  public static async create(
    idMonitoreo: number,
    archivo: File,
  ): Promise<ImagenMonitoreo> {
    const values = await toRow(idMonitoreo, archivo);

    const result = await db
      .insert(ImagenesMonitoreoSchema)
      .values(values)
      .onConflictDoUpdate({
        target: [
          ImagenesMonitoreoSchema.idMonitoreo,
          ImagenesMonitoreoSchema.nombre,
        ],
        set: {
          tipo: values.tipo,
          archivo: values.archivo,
          updateAt: values.updateAt,
        },
      })
      .returning();

    return toImagenMonitoreo(result[0]);
  }

  /** Guarda varios `File` de un monitoreo (reemplaza los que ya existan). */
  public static async createMany(
    idMonitoreo: number,
    archivos: File[],
  ): Promise<ImagenMonitoreo[]> {
    if (archivos.length === 0) return [];

    const values = await Promise.all(
      archivos.map((archivo) => toRow(idMonitoreo, archivo)),
    );

    const result = await db
      .insert(ImagenesMonitoreoSchema)
      .values(values)
      .onConflictDoUpdate({
        target: [
          ImagenesMonitoreoSchema.idMonitoreo,
          ImagenesMonitoreoSchema.nombre,
        ],
        set: {
          tipo: sql`excluded.tipo`,
          archivo: sql`excluded.archivo`,
          updateAt: sql`excluded.update_at`,
        },
      })
      .returning();

    return result.map(toImagenMonitoreo);
  }

  /** Elimina una imagen concreta de un monitoreo. */
  public static async delete(
    idMonitoreo: number,
    nombre: string,
  ): Promise<void> {
    await db
      .delete(ImagenesMonitoreoSchema)
      .where(
        and(
          eq(ImagenesMonitoreoSchema.idMonitoreo, idMonitoreo),
          eq(ImagenesMonitoreoSchema.nombre, nombre),
        ),
      );
  }

  /** Elimina todas las imágenes de un monitoreo. */
  public static async deleteByMonitoreo(idMonitoreo: number): Promise<void> {
    await db
      .delete(ImagenesMonitoreoSchema)
      .where(eq(ImagenesMonitoreoSchema.idMonitoreo, idMonitoreo));
  }
}
