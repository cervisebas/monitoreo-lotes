interface R2Body {
  readonly size: number;
  readonly uploaded: Date;
  readonly httpMetadata?: { contentType?: string };
  arrayBuffer(): Promise<ArrayBuffer>;
  json<T>(): Promise<T>;
}

interface R2BucketBinding {
  get(key: string): Promise<R2Body | null>;
  put(key: string, value: string | ArrayBuffer | ArrayBufferView, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
}

export interface WorkerBindings {
  HYPERDRIVE: { connectionString: string };
  STORAGE: R2BucketBinding;
  STATIC_ASSETS: { fetch(input: Request | string): Promise<Response> };
}

let workerBindings: WorkerBindings;

export function configureWorkerBindings(bindings: WorkerBindings) {
  workerBindings = bindings;
}

export function getWorkerBindings() {
  if (!workerBindings) throw new Error('Cloudflare bindings aún no fueron inicializados');
  return workerBindings;
}
