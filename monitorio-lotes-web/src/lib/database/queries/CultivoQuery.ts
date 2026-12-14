import { eq, sql } from 'drizzle-orm';
import { db } from '../client';
import { CultivosSchema, type Cultivo, type NuevoCultivo } from '../schemas';

export class CultivoQuery {
  /** Obtiene todos los cultivos. */
  public static async getAll(): Promise<Cultivo[]> {
    return await db.select().from(CultivosSchema).orderBy(CultivosSchema.id);
  }

  /** Obtiene un cultivo por su ID. */
  public static async getById(id: number): Promise<Cultivo | undefined> {
    const result = await db
      .select()
      .from(CultivosSchema)
      .where(eq(CultivosSchema.id, id))
      .limit(1);

    return result[0];
  }

  /** Crea un cultivo (actualiza si ya existe por id). */
  public static async create(data: NuevoCultivo): Promise<Cultivo> {
    const result = await db
      .insert(CultivosSchema)
      .values(data)
      .onConflictDoUpdate({
        target: CultivosSchema.id,
        set: data,
      })
      .returning();

    return result[0];
  }

  /** Crea o actualiza varios cultivos, útil al sincronizar la API. */
  public static async createMany(data: NuevoCultivo[]): Promise<Cultivo[]> {
    if (data.length === 0) return [];

    return await db
      .insert(CultivosSchema)
      .values(data)
      .onConflictDoUpdate({
        target: CultivosSchema.id,
        set: {
          nombre: sql`excluded.nombre`,
          updateAt: sql`excluded.update_at`,
        },
      })
      .returning();
  }

  /** Actualiza un cultivo por su ID. */
  public static async update(
    id: number,
    data: Partial<NuevoCultivo>,
  ): Promise<Cultivo | undefined> {
    const result = await db
      .update(CultivosSchema)
      .set(data)
      .where(eq(CultivosSchema.id, id))
      .returning();

    return result[0];
  }

  /** Elimina un cultivo por su ID. */
  public static async delete(id: number): Promise<void> {
    await db.delete(CultivosSchema).where(eq(CultivosSchema.id, id));
  }
}
