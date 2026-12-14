import { createRef } from 'react';
import type { MonitoringInfoSheetRef } from '../panel/MonitoringInfoSheet';

/**
 * Referencia global al panel de detalle de un monitoreo.
 *
 * Al estar montado en el layout raíz, cualquier parte de la aplicación puede
 * abrirlo con `refMonitoringInfoSheet.current?.open(idMonitoreo)`.
 */
export const refMonitoringInfoSheet = createRef<MonitoringInfoSheetRef>();
