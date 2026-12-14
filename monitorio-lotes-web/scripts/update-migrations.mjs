
import fs from 'node:fs';
import path from 'node:path';

const migrationsDir = path.resolve('drizzle');
const outputFile = path.resolve('drizzle/migrations.ts');

const folders = fs
  .readdirSync(migrationsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

const migrations = folders
  .map((folder) => {
    const migrationPath = path.join(
      migrationsDir,
      folder.name,
      'migration.sql',
    );

    if (!fs.existsSync(migrationPath)) return null;

    const sql = fs.readFileSync(migrationPath, 'utf8');

    return {
      name: folder.name,
      sql,
    };
  })
  .filter(Boolean);

const content = `// Archivo generado automáticamente. No editar manualmente.

export const migrations = ${JSON.stringify(migrations, null, 2)} as const;
`;

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, content, 'utf8');

console.log(`Se sincronizaron ${migrations.length} migraciones.`);
