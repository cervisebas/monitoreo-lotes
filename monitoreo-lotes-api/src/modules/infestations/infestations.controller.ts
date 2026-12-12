import { Controller, Get } from '@nestjs/common';
import { InfestationsService } from './infestations.service.js';

@Controller('infestations')
export class InfestationsController {
  constructor(private insfestationService: InfestationsService) {}

  @Get('list')
  public async getInfestationList() {
    return await this.insfestationService.getInfestationList();
  }
}
