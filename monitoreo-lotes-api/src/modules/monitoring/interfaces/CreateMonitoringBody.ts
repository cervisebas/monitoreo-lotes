import { Type } from 'class-transformer';
import {
  IsArray,
  IsDefined,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

class ArchivoItem {
  @IsNumber()
  id: number;

  @IsString()
  archivo: string;
}

export class CreateMonitoringBody {
  @IsDefined()
  @IsNumber()
  id: number;

  @IsDefined()
  @IsNumber()
  id_lote: number;

  @IsDefined()
  @IsNumber()
  id_plaga: number;

  @IsNumber()
  @Min(0)
  @Max(50)
  conteo: number;

  @IsOptional()
  @IsString()
  observacion: string;

  @IsDefined()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArchivoItem)
  archivos: {
    id: number;
    archivo: string;
  }[];
}
