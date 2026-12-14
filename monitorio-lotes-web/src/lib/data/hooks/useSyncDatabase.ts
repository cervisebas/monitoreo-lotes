'use client';

import { useCallback, useEffect, useState } from 'react';
import { syncDatabase } from '../syncDatabase';
import type { SyncDatabaseResult } from '../syncDatabase';

export type SyncDatabaseStatus = 'idle' | 'syncing' | 'success' | 'error';

export type UseSyncDatabaseOptions = {
  /** Permite desactivar la sincronización automática al iniciar. */
  enabled?: boolean;
};

export type UseSyncDatabaseReturn = {
  status: SyncDatabaseStatus;
  syncing: boolean;
  synced: boolean;
  error: Error | null;
  result: SyncDatabaseResult | null;
  /** Fuerza una sincronización (reutiliza la promesa si ya está en curso). */
  sync: () => Promise<SyncDatabaseResult>;
};

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error(String(cause));
}

/**
 * Sincroniza la base local con el backend al iniciar la app.
 *
 * ```tsx
 * export function DatabaseInitializer() {
 *   useSyncDatabase();
 *   return null;
 * }
 * ```
 */
export function useSyncDatabase(
  options: UseSyncDatabaseOptions = {},
): UseSyncDatabaseReturn {
  const { enabled = true } = options;

  const [status, setStatus] = useState<SyncDatabaseStatus>(
    enabled ? 'syncing' : 'idle',
  );
  const [error, setError] = useState<Error | null>(null);
  const [result, setResult] = useState<SyncDatabaseResult | null>(null);

  const handleSuccess = useCallback((nextResult: SyncDatabaseResult) => {
    setResult(nextResult);
    setStatus('success');
  }, []);

  const handleError = useCallback((cause: unknown) => {
    setError(toError(cause));
    setStatus('error');
  }, []);

  const sync = useCallback(async () => {
    setStatus('syncing');
    setError(null);

    try {
      const nextResult = await syncDatabase();

      handleSuccess(nextResult);

      return nextResult;
    } catch (cause: unknown) {
      handleError(cause);
      throw toError(cause);
    }
  }, [handleError, handleSuccess]);

  useEffect(() => {
    if (!enabled) return;

    // `syncDatabase` es singleton, así que en StrictMode se reutiliza la misma
    // promesa en lugar de duplicar las peticiones.
    syncDatabase().then(handleSuccess).catch(handleError);
  }, [enabled, handleError, handleSuccess]);

  return {
    status,
    syncing: status === 'syncing',
    synced: status === 'success',
    error,
    result,
    sync,
  };
}
