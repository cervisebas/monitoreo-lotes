import { Controller, Get } from '@nestjs/common';
import { PlotsService } from './plots.service.js';

@Controller('plots')
export class PlotsController {
  constructor(private plotsService: PlotsService) {}

  @Get()
  public getPlotFile() {
    return this.plotsService.getGeoJsonFile();
  }

  @Get('metadata')
  public getPlotMetadata() {
    return this.plotsService.getGeoJsonMetadata();
  }
}
