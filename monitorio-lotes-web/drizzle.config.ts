import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './src/lib/database/schemas/index.ts',
  dialect: 'sqlite',
  dbCredentials: {
    url: 'file:database.sqlite3',
  },
});
