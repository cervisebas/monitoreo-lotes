import { HttpClient } from '../http-client';
import type {
  Plot,
  PlotFeatureCollection,
  PlotFileMetadata,
} from '../interfaces';

export class PlotsApi extends HttpClient {
  public static async getGeoJson(): Promise<PlotFeatureCollection> {
    const { data } = await this.http.get<PlotFeatureCollection>('/plots/file');

    return data;
  }

  public static async getGeoJsonMetadata(): Promise<PlotFileMetadata> {
    const { data } = await this.http.get<PlotFileMetadata>(
      '/plots/file/metadata',
    );

    return data;
  }

  public static async getList(): Promise<Plot[]> {
    const { data } = await this.http.get<Plot[]>('/plots/list');

    return data;
  }

  public static async movePlots(lat: number, lng: number) {
    const { data } = await this.http.patch('/plots/location', {
      latitude: lat,
      longitude: lng,
    });

    return data;
  }
}
