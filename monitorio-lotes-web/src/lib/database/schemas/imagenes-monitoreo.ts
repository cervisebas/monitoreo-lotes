import { sql } from 'drizzle-orm';
import {
  blob,
  primaryKey,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';
import { MonitoreoSchema } from './monitoreo';

export const ImagenesMonitoreoSchema = sqliteTable(
  'imagenes_monitoreo',
  {
    idMonitoreo: blob('id_monitoreo', { mode: 'bigint' })
      .notNull()
      .references(() => MonitoreoSchema.id, { onDelete: 'cascade' }),
    nombre: text('nombre').notNull(),
    tipo: text('tipo').notNull().default(''),
    archivo: blob('archivo', { mode: 'buffer' }).$type<Uint8Array>().notNull(),
    updateAt: text('update_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
  },
  (table) => [primaryKey({ columns: [table.idMonitoreo, table.nombre] })],
);

export type ImagenMonitoreoRow = typeof ImagenesMonitoreoSchema.$inferSelect;
export type NuevaImagenMonitoreoRow =
  typeof ImagenesMonitoreoSchema.$inferInsert;
