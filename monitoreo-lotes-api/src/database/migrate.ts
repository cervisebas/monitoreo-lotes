import { db } from './index.js';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

export async function initializeDatabase() {
  await migrate(db, {
    migrationsFolder: './drizzle',
  });
}
