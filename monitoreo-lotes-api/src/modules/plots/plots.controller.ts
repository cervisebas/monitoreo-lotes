import { Controller, Get } from '@nestjs/common';
import { PlotsService } from './plots.service.js';

@Controller('plots')
export class PlotsController {
  constructor(private plotsService: PlotsService) {}

  @Get('file')
  public getPlotFile() {
    return this.plotsService.getGeoJsonFile();
  }

  @Get('file/metadata')
  public getPlotMetadata() {
    return this.plotsService.getGeoJsonMetadata();
  }

  @Get('list')
  public async getPlotList() {
    return await this.plotsService.getPlotList();
  }
}
