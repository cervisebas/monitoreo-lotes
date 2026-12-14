import { IsLatitude, IsLongitude } from 'class-validator';

export class MovePlotsBody {
  @IsLatitude({
    message: 'latitude debe ser una latitud válida (entre -90 y 90)',
  })
  latitude: number;

  @IsLongitude({
    message: 'longitude debe ser una longitud válida (entre -180 y 180)',
  })
  longitude: number;
}
