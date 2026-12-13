import { HttpClient } from '../http-client';
import type {
  CreateMonitoringPayload,
  Monitoring,
} from '../interfaces';
import { normalizeList } from '../utils/monitoringUtils';

type MonitoringResponse = Monitoring | Monitoring[];

export class MonitoringApi extends HttpClient {
  public static async getAll(): Promise<Monitoring[]> {
    const { data } = await this.http.get<MonitoringResponse>('/monitoring');

    return normalizeList(data);
  }

  public static async getByPlot(plotId: number): Promise<Monitoring[]> {
    const { data } = await this.http.get<MonitoringResponse>(
      `/monitoring/${plotId}`,
    );

    return normalizeList(data);
  }

  public static async create(payload: CreateMonitoringPayload): Promise<void> {
    const formData = new FormData();

    formData.append('id', String(payload.id));
    formData.append('id_lote', String(payload.id_lote));
    formData.append('id_plaga', String(payload.id_plaga));
    formData.append('conteo', String(payload.conteo));
    formData.append('observacion', payload.observacion);

    formData.append(
      'archivos',
      JSON.stringify(
        payload.archivos.map(({ id, archivo }) => ({
          id,
          archivo: archivo.name,
        })),
      ),
    );

    for (const { archivo } of payload.archivos) {
      formData.append('files', archivo);
    }

    await this.http.post('/monitoring', formData);
  }
}
