import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { CreateMonitoringBody } from './interfaces/CreateMonitoringBody.js';
import { MonitoringService } from './monitoring.service.js';

@Controller('monitoring')
export class MonitoringController {
  constructor(private monitoringService: MonitoringService) {}

  @Post()
  @UseInterceptors(FilesInterceptor('files', 10))
  public async createMonitoring(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() data: CreateMonitoringBody,
  ) {
    data.archivos = JSON.parse(data.archivos as never);
    await this.monitoringService.saveMonitoring(
      data.id,
      data.id_lote,
      data.id_plaga,
      data.conteo,
      data.observacion,
      files.map((file) => {
        const info = data.archivos.find(
          (archivo) => archivo.archivo === file.originalname,
        );

        return {
          id: info!.id,
          archivo: file,
        };
      }),
    );
  }

  @Get()
  public async getAllList() {
    return await this.monitoringService.monitoringList();
  }

  @Get(':plot_id')
  public async getMonitoringListWithPlotId(@Param('plot_id') plot_id: string) {
    return await this.monitoringService.monitoringList(Number(plot_id));
  }

  @Get('image/:name_file')
  public getImageFile(
    @Res() res: import('express').Response,
    @Param('name_file') name_file: string,
  ) {
    return this.monitoringService.getImageFile(name_file).then((image) => {
      if (!image) return res.status(404).send();
      res.setHeader('Content-Type', image.contentType);
      return res.end(Buffer.from(image.body));
    });
  }
}
