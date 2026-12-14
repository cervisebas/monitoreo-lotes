import type { Crop } from './crop.interface';
import type { Infestation } from './infestation.interface';

/** Imagen asociada a un monitoreo. */
export interface MonitoringImage {
  idMonitoreo: number;
  archivo: string;
}

/** Lote incluido en la respuesta de un monitoreo. */
export interface MonitoringPlot {
  id: number;
  nombre: string;
  updateAt: string;
  cultivo: Crop | null;
}

/** Monitoreo devuelto por `GET /monitoring` y `GET /monitoring/:plot_id`. */
export interface Monitoring {
  id: number;
  conteo: number;
  observacion: string;
  updateAt: string;
  lote: MonitoringPlot;
  plaga: Infestation | null;
  imagenes: MonitoringImage[];
}

/** Archivo que se envía al crear un monitoreo. */
export interface MonitoringFile {
  /** Id que la API asocia al archivo dentro de la tabla de imágenes. */
  id: number | bigint;
  archivo: File;
}

/**
 * Datos necesarios para `POST /monitoring`.
 * Se envían como `multipart/form-data`: los campos escalares, los archivos
 * y una descripción JSON con el id/nombre de cada archivo.
 */
export interface CreateMonitoringPayload {
  id: number | bigint;
  id_lote: number;
  id_plaga: number;
  conteo: number;
  observacion: string;
  archivos: MonitoringFile[];
}
