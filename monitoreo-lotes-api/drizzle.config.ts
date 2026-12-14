import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
  out: './drizzle',
  schema: './src/database/schemas',
  dialect: 'postgresql',
  dbCredentials: databaseUrl
    ? { url: databaseUrl, ssl: 'require' }
    : {
        host: process.env.DB_URL!,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER!,
        password: process.env.DB_PASSWORD!,
        database: process.env.DB_NAME!,
        ssl: false,
      },
});
