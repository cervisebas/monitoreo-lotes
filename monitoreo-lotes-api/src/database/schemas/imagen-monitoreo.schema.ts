import { bigint, pgTable, primaryKey, varchar } from 'drizzle-orm/pg-core';
import { monitoreo } from './monitoreo.schema.js';

export const imagenesMonitoreo = pgTable(
  'imagenes_monitoreo',
  {
    idMonitoreo: bigint('id_monitoreo', { mode: 'number' })
      .notNull()
      .references(() => monitoreo.id, { onDelete: 'cascade' }),
    archivo: varchar('archivo', { length: 255 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.idMonitoreo, table.archivo] })],
);

export type ImagenMonitoreo = typeof imagenesMonitoreo.$inferSelect;
export type NuevaImagenMonitoreo = typeof imagenesMonitoreo.$inferInsert;
