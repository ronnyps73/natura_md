import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiagnosticoManifestacion } from '../../catalogos-clinicos/diagnosticos/entities/diagnostico-manifestacion.entity';
import { DiagnosticosModule } from '../../catalogos-clinicos/diagnosticos/diagnosticos.module';
import { ConsultasModule } from '../consultas/consultas.module';
import { EvaluacionManifestacion } from '../evaluaciones-manifestaciones/entities/evaluacion-manifestacion.entity';
import { EvaluacionesController } from './evaluaciones.controller';
import { EvaluacionesService } from './evaluaciones.service';
import { Evaluacion } from './entities/evaluacion.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Evaluacion,
      EvaluacionManifestacion,
      DiagnosticoManifestacion,
    ]),
    forwardRef(() => ConsultasModule),
    DiagnosticosModule,
  ],
  controllers: [EvaluacionesController],
  providers: [EvaluacionesService],
  exports: [EvaluacionesService],
})
export class EvaluacionesModule {}
