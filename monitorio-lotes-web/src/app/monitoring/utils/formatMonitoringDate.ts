const dateFormatter = new Intl.DateTimeFormat('es', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function parseMonitoringDate(value: string): Date | null {
  if (!value) {
    return null;
  }

  // SQLite puede devolver `YYYY-MM-DD HH:MM:SS` (UTC) en lugar de ISO.
  const normalized = value.includes('T')
    ? value
    : `${value.replace(' ', 'T')}Z`;
  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? null : date;
}

/** Formatea la fecha de un monitoreo para mostrarla en la interfaz. */
export function formatMonitoringDate(value: string): string {
  const date = parseMonitoringDate(value);

  return date ? dateFormatter.format(date) : 'Sin fecha';
}

/** Devuelve la fecha en milisegundos; 0 si no se puede interpretar. */
export function getMonitoringTimestamp(value: string): number {
  return parseMonitoringDate(value)?.getTime() ?? 0;
}
