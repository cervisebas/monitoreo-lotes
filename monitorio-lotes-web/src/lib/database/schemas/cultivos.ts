import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const CultivosSchema = sqliteTable('cultivos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nombre: text('nombre').notNull(),
  updateAt: text('update_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});

export type Cultivo = typeof CultivosSchema.$inferSelect;
export type NuevoCultivo = typeof CultivosSchema.$inferInsert;
