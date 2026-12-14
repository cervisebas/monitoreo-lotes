'use client';

import { useCallback, useEffect, useState } from 'react';
import { CultivoQuery } from '@/lib/database/queries/CultivoQuery';
import { LoteQuery } from '@/lib/database/queries/LoteQuery';
import { PlagaQuery } from '@/lib/database/queries/PlagaQuery';
import type { Cultivo } from '@/lib/database/schemas/cultivos';
import type { Lote } from '@/lib/database/schemas/lotes';
import type { Plaga } from '@/lib/database/schemas/plagas';

export type MonitoringFormData = {
  lote: Lote;
  cultivo: Cultivo | undefined;
  plagas: Plaga[];
};

type MonitoringFormState = {
  data: MonitoringFormData | null;
  loading: boolean;
  error: string | null;
};

/**
 * Carga el lote y las plagas necesarias para registrar un monitoreo.
 *
 * Primero consulta la base local; si aún no tiene datos (por ejemplo, en el
 * primer arranque) espera la sincronización y vuelve a consultar.
 */
export function useMonitoringFormData(loteId: number | null) {
  const [state, setState] = useState<MonitoringFormState>(() => ({
    data: null,
    loading: loteId !== null,
    error: loteId === null ? 'La URL no incluye un ID de lote válido.' : null,
  }));
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (loteId === null) {
      return;
    }

    const idLote = loteId;
    let active = true;

    async function load() {
      try {
        // Import dinámico: el módulo de migraciones crea el worker de SQLite y
        // no debe evaluarse durante el renderizado del servidor.
        const { dbReady } = await import('@/lib/database/migrate');
        await dbReady;

        let lote = await LoteQuery.getById(idLote);
        let plagas = await PlagaQuery.getAll();

        if (!lote || plagas.length === 0) {
          const { syncDatabase } = await import('@/lib/data/syncDatabase');
          await syncDatabase().catch(() => undefined);

          lote = lote ?? (await LoteQuery.getById(idLote));

          if (plagas.length === 0) {
            plagas = await PlagaQuery.getAll();
          }
        }

        if (!active) {
          return;
        }

        if (!lote) {
          setState({
            data: null,
            loading: false,
            error: 'No se encontró el lote solicitado.',
          });
          return;
        }

        const cultivo = await CultivoQuery.getById(lote.idCultivo);

        if (!active) {
          return;
        }

        setState({
          data: { lote, cultivo, plagas },
          loading: false,
          error:
            plagas.length === 0
              ? 'No hay plagas disponibles en este dispositivo. Sincroniza los datos para continuar.'
              : null,
        });
      } catch (cause) {
        console.error(cause);

        if (active) {
          setState({
            data: null,
            loading: false,
            error: 'No se pudieron cargar los datos del monitoreo.',
          });
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [loteId, reloadToken]);

  const reload = useCallback(() => {
    if (loteId === null) {
      return;
    }

    setState({ data: null, loading: true, error: null });
    setReloadToken((value) => value + 1);
  }, [loteId]);

  return { ...state, reload };
}
