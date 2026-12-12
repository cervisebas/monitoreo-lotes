export interface CreateMonitoringBody {
  id: number;
  id_lote: number;
  id_plaga: number;
  conteo: number;
  observacion: string;
  archivos: {
    id: number;
    archivo: string;
  }[];
}
