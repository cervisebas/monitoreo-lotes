import { Injectable, InternalServerErrorException } from '@nestjs/common';
import path from 'path';
import fs from 'fs';

@Injectable()
export class PlotsService {
  private readonly filePath = path.resolve(
    process.cwd(),
    'assets',
    'lotes.geojson',
  );

  public getGeoJsonFile() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');

      return JSON.parse(data);
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('No se pudo leer el archivo');
    }
  }

  public getGeoJsonMetadata() {
    try {
      const stats = fs.statSync(this.filePath);

      return {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
      };
    } catch (error) {
      console.error(error);

      throw new InternalServerErrorException('No se pudo leer el archivo');
    }
  }
}
