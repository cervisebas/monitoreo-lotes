
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

let worker: Worker | undefined;
let counter = 0;

const pending = new Map<number, {
  resolve: (value: any) => void;
  reject: (error: Error) => void;
}>();

let resolveReady!: () => void;
let rejectReady!: (error: Error) => void;

const ready = new Promise<void>((resolve, reject) => {
  resolveReady = resolve;
  rejectReady = reject;
});

let initialized = false;
let initializationError: Error | undefined;

function getWorker() {
  if (worker) return worker;

  worker = new Worker(
    new URL('./sqlite.worker.ts', import.meta.url),
    { type: 'module' },
  );

  worker.onmessage = ({ data }) => {
    if (data.type === 'ready') {
      initialized = true;
      resolveReady();
      return;
    }

    if (data.type === 'init-error') {
      initializationError = new Error(data.error);
      rejectReady(initializationError);
      return;
    }

    const request = pending.get(data.id);
    if (!request) return;

    pending.delete(data.id);

    if (!data.success) {
      request.reject(new Error(data.error));
      return;
    }

    request.resolve(data);
  };

  worker.onerror = (event) => {
    const error = new Error(event.message || 'Error en SQLite Worker');

    if (!initialized) {
      initializationError = error;
      rejectReady(error);
    }

    for (const request of pending.values()) {
      request.reject(error);
    }

    pending.clear();
  };

  return worker;
}

export async function execute(
  sql: string,
  params: unknown[] = [],
  method: string = 'run',
  rowMode?: 'array' | 'object',
) {
  getWorker();

  if (initializationError) throw initializationError;

  await ready;

  const id = ++counter;

  return new Promise<any>((resolve, reject) => {
    pending.set(id, { resolve, reject });

    worker!.postMessage({
      id,
      sql,
      params,
      method,
      rowMode,
    });
  });
}

export function executeMultiple(sql: string) {
  return execute(sql, [], 'script');
}
