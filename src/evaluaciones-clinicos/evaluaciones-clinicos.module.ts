import { Module } from '@nestjs/common';
import { ConsultasModule } from './consultas/consultas.module';
import { EvaluacionesModule } from './evaluaciones/evaluaciones.module';

@Module({
  imports: [ConsultasModule, EvaluacionesModule],
  exports: [ConsultasModule, EvaluacionesModule],
})
export class EvaluacionesClinicosModule {}
