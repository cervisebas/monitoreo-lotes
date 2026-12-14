import axios, { type AxiosInstance } from 'axios';

/**
 * URL base de la API de monitoreo.
 * Se puede sobreescribir con `NEXT_PUBLIC_API_URL`.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost:3001';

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
