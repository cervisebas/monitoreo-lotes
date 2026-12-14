import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { CultivosSchema } from './cultivos';

export const LotesSchema = sqliteTable('lotes', {
  id: integer('id').primaryKey(),
  nombre: text('nombre').notNull().unique(),
  idCultivo: integer('id_cultivo')
    .notNull()
    .references(() => CultivosSchema.id),
  updateAt: text('update_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});

export type Lote = typeof LotesSchema.$inferSelect;
export type NuevoLote = typeof LotesSchema.$inferInsert;
