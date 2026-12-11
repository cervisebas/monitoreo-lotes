import { Module } from '@nestjs/common';
import { PlotsController } from './plots.controller.js';
import { PlotsService } from './plots.service.js';

@Module({
  controllers: [PlotsController],
  providers: [PlotsService],
})
export class PlotsModule {}
