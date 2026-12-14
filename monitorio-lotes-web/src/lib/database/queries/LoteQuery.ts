import { eq, sql } from 'drizzle-orm';
import { db } from '../client';
import { LotesSchema, type Lote, type NuevoLote } from '../schemas';

export class LoteQuery {
  /** Obtiene todos los lotes. */
  public static async getAll(): Promise<Lote[]> {
    return await db.select().from(LotesSchema).orderBy(LotesSchema.id);
  }

  /** Obtiene un lote por su ID. */
  public static async getById(id: number): Promise<Lote | undefined> {
    const result = await db
      .select()
      .from(LotesSchema)
      .where(eq(LotesSchema.id, id))
      .limit(1);

    return result[0];
  }

  /** Obtiene los lotes de un cultivo. */
  public static async getByCultivoId(idCultivo: number): Promise<Lote[]> {
    return await db
      .select()
      .from(LotesSchema)
      .where(eq(LotesSchema.idCultivo, idCultivo))
      .orderBy(LotesSchema.id);
  }

  /** Crea un lote (actualiza si ya existe por id). */
  public static async create(data: NuevoLote): Promise<Lote> {
    const result = await db
      .insert(LotesSchema)
      .values(data)
      .onConflictDoUpdate({
        target: LotesSchema.id,
        set: data,
      })
      .returning();

    return result[0];
  }

  /** Crea o actualiza varios lotes, útil al sincronizar la API. */
  public static async createMany(data: NuevoLote[]): Promise<Lote[]> {
    if (data.length === 0) return [];

    return await db
      .insert(LotesSchema)
      .values(data)
      .onConflictDoUpdate({
        target: LotesSchema.id,
        set: {
          nombre: sql`excluded.nombre`,
          idCultivo: sql`excluded.id_cultivo`,
          updateAt: sql`excluded.update_at`,
        },
      })
      .returning();
  }

  /** Actualiza un lote por su ID. */
  public static async update(
    id: number,
    data: Partial<NuevoLote>,
  ): Promise<Lote | undefined> {
    const result = await db
      .update(LotesSchema)
      .set(data)
      .where(eq(LotesSchema.id, id))
      .returning();

    return result[0];
  }

  /** Elimina un lote por su ID. */
  public static async delete(id: number): Promise<void> {
    await db.delete(LotesSchema).where(eq(LotesSchema.id, id));
  }
}
