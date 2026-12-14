import { desc, eq, sql } from 'drizzle-orm';
import { db } from '../client';
import {
  MonitoreoSchema,
  type Monitoreo,
  type NuevoMonitoreo,
} from '../schemas';

export class MonitoreoQuery {
  /** Obtiene todos los monitoreos. */
  public static async getAll(synchronized?: boolean): Promise<Monitoreo[]> {
    return await db.select()
      .from(MonitoreoSchema)
      .orderBy(MonitoreoSchema.id)
      .where(synchronized !== undefined ? eq(MonitoreoSchema.synchronized, synchronized) : undefined);
  }

  /** Obtiene un monitoreo por su ID. */
  public static async getById(id: number): Promise<Monitoreo | undefined> {
    const result = await db
      .select()
      .from(MonitoreoSchema)
      .where(eq(MonitoreoSchema.id, id))
      .limit(1);

    return result[0];
  }

  /** Obtiene los monitoreos de un lote. */
  public static async getByLoteId(idLote: number): Promise<Monitoreo[]> {
    return await db
      .select()
      .from(MonitoreoSchema)
      .where(eq(MonitoreoSchema.idLote, idLote))
      .orderBy(MonitoreoSchema.id);
  }

  /** Obtiene el siguiente ID disponible para un monitoreo local. */
  public static getNextId() {
    let semilla = (Date.now() ^ 0x5deece66d) >>> 0;

    const mezclar = () => {
      semilla = (semilla * 1664525 + 1013904223) >>> 0;
      return semilla / 4294967296;
    };

    let digitos = String(Math.floor(mezclar() * 9) + 1);
    for (let i = 0; i < 15; i++) {
      digitos += Math.floor(mezclar() * 10);
    }

    return Number(BigInt(digitos));
  }

  /** Crea un monitoreo (actualiza si ya existe por id). */
  public static async create(data: NuevoMonitoreo): Promise<Monitoreo> {
    const result = await db
      .insert(MonitoreoSchema)
      .values(data)
      .onConflictDoUpdate({
        target: MonitoreoSchema.id,
        set: data,
      })
      .returning();

    return result[0];
  }

  /** Crea o actualiza varios monitoreos, útil al sincronizar la API. */
  public static async createMany(data: NuevoMonitoreo[]): Promise<Monitoreo[]> {
    if (data.length === 0) return [];

    return await db
      .insert(MonitoreoSchema)
      .values(data)
      .onConflictDoUpdate({
        target: MonitoreoSchema.id,
        set: {
          idLote: sql`excluded.id_lote`,
          idPlaga: sql`excluded.id_plaga`,
          conteo: sql`excluded.conteo`,
          observacion: sql`excluded.observacion`,
          updateAt: sql`excluded.update_at`,
        },
      })
      .returning();
  }

  /** Actualiza un monitoreo por su ID. */
  public static async update(
    id: number,
    data: Partial<NuevoMonitoreo>,
  ): Promise<Monitoreo | undefined> {
    const result = await db
      .update(MonitoreoSchema)
      .set(data)
      .where(eq(MonitoreoSchema.id, id))
      .returning();

    return result[0];
  }

  /** Elimina un monitoreo por su ID (sus imágenes caen por cascada). */
  public static async delete(id: number): Promise<void> {
    await db.delete(MonitoreoSchema).where(eq(MonitoreoSchema.id, id));
  }
}
