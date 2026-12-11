import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller.js';
import { AppService } from '@/app.service.js';
import { PlotsModule } from '@modules/plots/plots.module.js';
import { MonitoringModule } from '@modules/monitoring/monitoring.module.js';

@Module({
  imports: [PlotsModule, MonitoringModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
