import { migrations } from '@drizzle/migrations';
import { client } from './client';

const CREATE_MIGRATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS __migrations (
    name TEXT PRIMARY KEY NOT NULL,
    applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`;

async function getAppliedMigrations() {
  const result = await client.execute('SELECT name FROM __migrations');

  return new Set(result.rows.map((row) => String(row.name)));
}

export async function runMigrations(): Promise<void> {
  await client.execute('PRAGMA foreign_keys = ON');
  await client.execute(CREATE_MIGRATIONS_TABLE);

  const applied = await getAppliedMigrations();

  for (const migration of migrations) {
    if (applied.has(migration.name)) continue;

    await client.executeMultiple(migration.sql);

    await client.execute({
      sql: 'INSERT INTO __migrations (name) VALUES (?)',
      args: [migration.name],
    });
  }
}

/**
 * Migración inicial. Quien necesite la base puede esperarla:
 *
 * ```ts
 * import { dbReady } from '@/lib/database';
 * await dbReady;
 * ```
 */
export const dbReady = runMigrations();
