import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCircleCheck, faClock } from '@fortawesome/free-solid-svg-icons';

export type MonitoringStatus = 'pending' | 'synchronized';

export type MonitoringStatusStyle = {
  label: string;
  description: string;
  icon: IconDefinition;
  badgeClassName: string;
};

/**
 * Estilos y textos de los estados de un monitoreo local.
 *
 * `synchronized` vive en la base local: indica si el monitoreo ya se subió al
 * servidor o si sigue pendiente de sincronización.
 */
export const monitoringStatusStyles: Record<
  MonitoringStatus,
  MonitoringStatusStyle
> = {
  pending: {
    label: 'Pendiente',
    description: 'Se sincronizará cuando haya conexión.',
    icon: faClock,
    badgeClassName: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  synchronized: {
    label: 'Sincronizado',
    description: 'Ya está guardado en el servidor.',
    icon: faCircleCheck,
    badgeClassName: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};
