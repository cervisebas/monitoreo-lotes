/**
 * Plaga registrada en la API.
 * Corresponde a la tabla `plaga` y a `GET /infestations/list`.
 */
export interface Infestation {
  id: number;
  nombre: string;
  updateAt: string;
}
