import { drizzle } from 'drizzle-orm/sqlite-proxy';
import { execute } from './wrapper/sqlite-client';


/* const DB_FILE = 'database.db';
export const dbUrl = `file:${DB_FILE}`;

const client = createClient({ url: dbUrl });
export const db = drizzle({ client }); */

export const db = drizzle(
  {
    run: async (sql, params) => {
      const result = await execute(sql, params, 'run');

      return {
        changes: result.changes,
        lastInsertRowid: result.lastInsertRowid,
      };
    },

    all: async (sql, params, rowMode) => {
      const result = await execute(sql, params, 'all', rowMode);

      return result.rows;
    },

    get: async (sql, params, rowMode) => {
      const result = await execute(sql, params, 'get', rowMode);

      return result.rows[0];
    },
  },
  // { schema: schema },
);

// export { client };
