import type { Infestation } from '@/lib/api';
import { PlagaQuery } from '@/lib/database';
import type { NuevaPlaga } from '@/lib/database';

/** Sincroniza las plagas desde `GET /infestations/list`. */
export async function syncPlagas(infestations: Infestation[]): Promise<number> {
  const plagas = new Map<number, NuevaPlaga>();

  for (const infestation of infestations) {
    plagas.set(infestation.id, {
      id: infestation.id,
      nombre: infestation.nombre,
      updateAt: infestation.updateAt,
    });
  }

  const values = [...plagas.values()];

  await PlagaQuery.createMany(values);

  return values.length;
}
