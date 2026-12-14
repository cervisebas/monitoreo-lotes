/**
 * Espera a que las migraciones de SQLite hayan terminado.
 *
 * El import es dinámico a propósito: `migrate` crea el worker de SQLite al
 * evaluarse y no debe ejecutarse durante el renderizado del servidor.
 */
export async function ensureDatabaseReady(): Promise<void> {
  const { dbReady } = await import('@/lib/database/migrate');
  await dbReady;
}
