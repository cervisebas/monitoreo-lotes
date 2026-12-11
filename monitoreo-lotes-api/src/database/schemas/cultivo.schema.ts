import { pgTable, serial, timestamp, varchar } from 'drizzle-orm/pg-core';

export const cultivos = pgTable('cultivo', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 255 }).notNull(),
  updateAt: timestamp('update_at', { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Cultivo = typeof cultivos.$inferSelect;
export type NuevoCultivo = typeof cultivos.$inferInsert;
