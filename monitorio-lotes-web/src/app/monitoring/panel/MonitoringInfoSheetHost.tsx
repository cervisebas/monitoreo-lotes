'use client';

import { refMonitoringInfoSheet } from '../constants/Refs';
import { MonitoringInfoSheet } from './MonitoringInfoSheet';

/**
 * Monta el panel universal de monitoreos una sola vez en el layout raíz.
 *
 * El componente queda fuera de las páginas, por lo que su estado sobrevive a
 * la navegación y puede abrirse desde cualquier parte de la aplicación.
 */
export function MonitoringInfoSheetHost() {
  return <MonitoringInfoSheet ref={refMonitoringInfoSheet} />;
}
