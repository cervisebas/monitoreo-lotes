/**
 * Lee el id de lote desde los search params de la URL.
 *
 * Acepta el valor repetido (`?loteId=1&loteId=2`) quedándose con el primero.
 */
export function parseLoteId(
  value: string | string[] | undefined,
): number | null {
  const rawValue = Array.isArray(value) ? value[0] : value;

  if (!rawValue) {
    return null;
  }

  const loteId = Number(rawValue);

  return Number.isInteger(loteId) && loteId > 0 ? loteId : null;
}
