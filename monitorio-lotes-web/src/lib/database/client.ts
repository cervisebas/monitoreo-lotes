import { createClient } from '@libsql/client-wasm';
import { drizzle } from 'drizzle-orm/libsql/wasm';


const DB_FILE = 'database.sqlite3';
export const dbUrl = `file:/${DB_FILE}`;

const client = createClient({ url: dbUrl });
export const db = drizzle({ client });

export { client };
