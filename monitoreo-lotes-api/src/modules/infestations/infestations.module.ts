import { Module } from '@nestjs/common';
import { InfestationsController } from './infestations.controller.js';
import { InfestationsService } from './infestations.service.js';

@Module({
  controllers: [InfestationsController],
  providers: [InfestationsService],
})
export class InfestationsModule {}
