import { HttpClient } from '../http-client';
import type { Infestation } from '../interfaces';

export class InfestationsApi extends HttpClient {
  public static async getList(): Promise<Infestation[]> {
    const { data } = await this.http.get<Infestation[]>('/infestations/list');

    return data;
  }
}
