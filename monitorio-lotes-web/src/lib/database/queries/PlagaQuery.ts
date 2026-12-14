import { eq, sql } from 'drizzle-orm';
import { db } from '../client';
import { PlagasSchema, type NuevaPlaga, type Plaga } from '../schemas';

export class PlagaQuery {
  /** Obtiene todas las plagas. */
  public static async getAll(): Promise<Plaga[]> {
    return await db.select().from(PlagasSchema).orderBy(PlagasSchema.id);
  }

  /** Obtiene una plaga por su ID. */
  public static async getById(id: number): Promise<Plaga | undefined> {
    const result = await db
      .select()
      .from(PlagasSchema)
      .where(eq(PlagasSchema.id, id))
      .limit(1);

    return result[0];
  }

  /** Crea una plaga (actualiza si ya existe por id). */
  public static async create(data: NuevaPlaga): Promise<Plaga> {
    const result = await db
      .insert(PlagasSchema)
      .values(data)
      .onConflictDoUpdate({
        target: PlagasSchema.id,
        set: data,
      })
      .returning();

    return result[0];
  }

  /** Crea o actualiza varias plagas, útil al sincronizar la API. */
  public static async createMany(data: NuevaPlaga[]): Promise<Plaga[]> {
    if (data.length === 0) return [];

    return await db
      .insert(PlagasSchema)
      .values(data)
      .onConflictDoUpdate({
        target: PlagasSchema.id,
        set: {
          nombre: sql`excluded.nombre`,
          updateAt: sql`excluded.update_at`,
        },
      })
      .returning();
  }

  /** Actualiza una plaga por su ID. */
  public static async update(
    id: number,
    data: Partial<NuevaPlaga>,
  ): Promise<Plaga | undefined> {
    const result = await db
      .update(PlagasSchema)
      .set(data)
      .where(eq(PlagasSchema.id, id))
      .returning();

    return result[0];
  }

  /** Elimina una plaga por su ID. */
  public static async delete(id: number): Promise<void> {
    await db.delete(PlagasSchema).where(eq(PlagasSchema.id, id));
  }
}
