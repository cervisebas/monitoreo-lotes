import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const PlagasSchema = sqliteTable('plagas', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nombre: text('nombre').notNull().unique(),
  updateAt: text('update_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
});

export type Plaga = typeof PlagasSchema.$inferSelect;
export type NuevaPlaga = typeof PlagasSchema.$inferInsert;
