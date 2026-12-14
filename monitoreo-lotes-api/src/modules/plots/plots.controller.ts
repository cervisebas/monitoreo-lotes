import { Body, Controller, Get, Patch } from '@nestjs/common';
import { PlotsService } from './plots.service.js';
import { MovePlotsBody } from './interfaces/MovePlotsBody.js';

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

  @Patch('location')
  public movePlots(@Body() body: MovePlotsBody) {
    return this.plotsService.moveGeoJsonTo(body.latitude, body.longitude);
  }
}
