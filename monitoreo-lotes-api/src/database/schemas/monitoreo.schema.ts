import {
  bigint,
  integer,
  pgTable,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import { lotes } from './lote.schema.js';
import { plagas } from './plaga.schema.js';

export const monitoreo = pgTable('monitoreo', {
  id: bigint('id', { mode: 'number' }).primaryKey().unique(),
  idLote: integer('id_lote')
    .notNull()
    .references(() => lotes.id),
  idPlaga: integer('id_plaga')
    .notNull()
    .references(() => plagas.id),
  conteo: integer('conteo').notNull().default(0),
  observacion: varchar('observacion', { length: 512 }).notNull(),
  updateAt: timestamp('update_at', { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Monitoreo = typeof monitoreo.$inferSelect;
export type NuevoMonitoreo = typeof monitoreo.$inferInsert;
