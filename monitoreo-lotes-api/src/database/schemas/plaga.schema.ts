import { pgTable, serial, timestamp, varchar } from 'drizzle-orm/pg-core';

export const plagas = pgTable('plagas', {
  id: serial('id').primaryKey(),
  nombre: varchar('nombre', { length: 255 }).notNull().unique(),
  updateAt: timestamp('update_at', { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export type Plaga = typeof plagas.$inferSelect;
export type NuevaPlaga = typeof plagas.$inferInsert;
