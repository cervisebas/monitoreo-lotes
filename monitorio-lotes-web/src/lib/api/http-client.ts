import axios, { type AxiosInstance } from 'axios';

/**
 * URL base de la API de monitoreo.
 * El proxy del Worker web reenvía `/api` al Worker Nest mediante service binding.
 */
export const API_BASE_URL = '/api';

/**
 * Cliente HTTP compartido por todas las clases de la API.
 * No se instancia: las clases hijas usan `this.http` de forma estática.
 */
export abstract class HttpClient {
  protected static readonly http: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 20_000,
    headers: {
      Accept: 'application/json',
    },
  });
}
