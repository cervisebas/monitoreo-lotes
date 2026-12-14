import { sql } from 'drizzle-orm';
import { blob, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { LotesSchema } from './lotes';
import { PlagasSchema } from './plagas';

export const MonitoreoSchema = sqliteTable('monitoreo', {
  id: blob('id', { mode: 'bigint' }).primaryKey(),
  idLote: integer('id_lote')
    .notNull()
    .references(() => LotesSchema.id),
  idPlaga: integer('id_plaga')
    .notNull()
    .references(() => PlagasSchema.id),
  conteo: integer('conteo').notNull().default(0),
  observacion: text('observacion').notNull(),
  updateAt: text('update_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
  synchronized: integer('synchronized', { mode: 'boolean' })
    .notNull()
    .default(false),
});

export type Monitoreo = typeof MonitoreoSchema.$inferSelect;
export type NuevoMonitoreo = typeof MonitoreoSchema.$inferInsert;
