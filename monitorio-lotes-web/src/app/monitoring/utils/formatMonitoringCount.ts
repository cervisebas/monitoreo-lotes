/** Texto del contador para la lista de monitoreos pendientes. */
export function formatMonitoringCount(count: number): string {
  return count === 1
    ? '1 monitoreo pendiente'
    : `${count} monitoreos pendientes`;
}
