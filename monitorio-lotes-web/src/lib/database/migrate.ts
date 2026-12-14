import { migrations } from '@drizzle/migrations';
import {
  execute,
  executeMultiple,
} from './wrapper/sqlite-client';

const CREATE_MIGRATIONS_TABLE = `
  CREATE TABLE IF NOT EXISTS __migrations (
    name TEXT PRIMARY KEY NOT NULL,
    applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`;

async function getAppliedMigrations(): Promise<Set<string>> {
  const result = await execute(
    'SELECT name FROM __migrations',
    [],
    'all',
    'array',
  );

  return new Set(
    result.rows.map((row: unknown[]) => String(row[0])),
  );
}

export async function runMigrations(): Promise<void> {
  try {
    await execute('PRAGMA foreign_keys = ON', [], 'run');

    await execute(
      CREATE_MIGRATIONS_TABLE,
      [],
      'script',
    );

    const applied = await getAppliedMigrations();

    for (const migration of migrations) {
      if (applied.has(migration.name)) continue;

      await executeMultiple(migration.sql);

      await execute(
        'INSERT INTO __migrations (name) VALUES (?)',
        [migration.name],
        'run',
      );
    }

    console.log('Migración finalizada!');
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export const dbReady = runMigrations();
