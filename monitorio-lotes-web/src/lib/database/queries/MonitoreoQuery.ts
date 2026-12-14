import { eq, sql } from 'drizzle-orm';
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
