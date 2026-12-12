import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core';
import { cultivos } from './cultivo.schema.js';

export const lotes = pgTable('lotes', {
  id: integer('id').primaryKey(),
  nombre: varchar('nombre', { length: 255 }).notNull().unique(),
  idCultivo: integer('id_cultivo')
    .notNull()
    .references(() => cultivos.id),
  updateAt: timestamp('update_at', { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Lote = typeof lotes.$inferSelect;
export type NuevoLote = typeof lotes.$inferInsert;
