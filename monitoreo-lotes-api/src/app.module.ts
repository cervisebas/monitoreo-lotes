import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller.js';
import { AppService } from '@/app.service.js';
import { PlotsModule } from '@modules/plots/plots.module.js';
import { MonitoringModule } from '@modules/monitoring/monitoring.module.js';
import { InfestationsModule } from '@modules/infestations/infestations.module.js';

@Module({
  imports: [PlotsModule, MonitoringModule, InfestationsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
