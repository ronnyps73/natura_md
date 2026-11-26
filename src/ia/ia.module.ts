import { Module } from '@nestjs/common';
import { PlanesModule } from './planes/planes.module';
import { ReportsModule } from './reports/reports.module';
import { DeepseekModule } from './deepseek/deepseek.module';
import { RecomendacionesModule } from './recomendaciones/recomendaciones.module';

@Module({
  imports: [ReportsModule, PlanesModule, RecomendacionesModule, DeepseekModule],
  exports: [ReportsModule, PlanesModule, RecomendacionesModule],
})
export class IaModule {}
