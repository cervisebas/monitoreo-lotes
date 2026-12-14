import { Pool, type PoolConfig } from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';

export let pool: Pool;
export let db!: NodePgDatabase;

export function configureDatabase(connection: string | PoolConfig) {
  if (pool) return;
  pool = new Pool({
    ...(typeof connection === 'string'
      ? { connectionString: connection }
      : connection),
    max: 5,
    connectionTimeoutMillis: 10_000,
  });
  db = drizzle({ client: pool });
}
