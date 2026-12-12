/* eslint-disable @typescript-eslint/no-explicit-any */
import path from 'path';
import fs from 'fs';
import { db } from '@/database/index.js';
import { cultivos, lotes, plagas } from '@/database/schemas.js';
import { sql } from 'drizzle-orm';

export async function syncPlots() {
  const lotesFile = fs.readFileSync(
    path.resolve(process.cwd(), 'assets', 'lotes.geojson'),
    'utf-8',
  );

  const lotesJson = JSON.parse(lotesFile);

  // Crear cultivos
  const _cultivos = Array.from(lotesJson['features']).map((item: any) => {
    return { nombre: item['properties']['cultivo'] };
  });

  await db
    .insert(cultivos)
    .values(_cultivos)
    .onConflictDoUpdate({
      target: [cultivos.id],
      set: {
        nombre: sql`excluded.nombre`,
      },
    });

  const _cultivos_list = await db.select().from(cultivos);
  const _cultivos_map = new Map<string, number>();

  _cultivos_list.forEach((v) => _cultivos_map.set(v.nombre, v.id));

  // Crear lotes
  const _lotes = Array.from(lotesJson['features']).map((item: any) => {
    const properties = item['properties'];

    return {
      id: properties['id'],
      nombre: properties['nombre'],
      idCultivo: _cultivos_map.get(properties['cultivo']) ?? 0,
    };
  });

  await db
    .insert(lotes)
    .values(_lotes)
    .onConflictDoUpdate({
      target: [lotes.nombre],
      set: {
        idCultivo: sql`excluded.id_cultivo`,
      },
    });

  // Crear plagas
  const _plagas = ['Chinche', 'Isoca', 'Trips', 'Arañuela', 'Pulgón'].map(
    (v) => ({ nombre: v }),
  );

  await db.insert(plagas).values(_plagas).onConflictDoNothing();
}
