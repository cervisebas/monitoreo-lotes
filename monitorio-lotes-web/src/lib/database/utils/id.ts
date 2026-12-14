export type DatabaseId = number | bigint;

const textDecoder = new TextDecoder();

function idText(value: unknown): string {
  if (typeof value === 'bigint' || typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value instanceof ArrayBuffer) {
    return textDecoder.decode(new Uint8Array(value));
  }

  if (ArrayBuffer.isView(value)) {
    return textDecoder.decode(
      new Uint8Array(value.buffer, value.byteOffset, value.byteLength),
    );
  }

  if (Array.isArray(value)) {
    return textDecoder.decode(Uint8Array.from(value));
  }

  return String(value);
}

/**
 * Normaliza un id para las columnas `blob` con modo `bigint` de SQLite.
 *
 * Los monitoreos locales usan ids de hasta 16 dígitos, que pueden superar el
 * máximo entero seguro de JavaScript; por eso el id se conserva como bigint.
 */
export function toBigIntId(value: DatabaseId): bigint {
  return typeof value === 'bigint' ? value : BigInt(value);
}

/**
 * Convierte el valor que devuelve SQLite para una columna `blob` a bigint.
 *
 * El driver entrega el blob como bytes (array, `Uint8Array` o `ArrayBuffer`),
 * así que no se puede usar `BigInt(value)` directamente.
 */
export function fromDatabaseId(value: unknown): bigint {
  return typeof value === 'bigint' ? value : BigInt(idText(value));
}
