import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiagnosticosModule } from '../../catalogos-clinicos/diagnosticos/diagnosticos.module';
import { ManifestacionesModule } from '../../catalogos-clinicos/manifestaciones/manifestaciones.module';
import { PacientesModule } from '../../pacientes/pacientes.module';
import { EvaluacionesModule } from '../evaluaciones/evaluaciones.module';
import { Consulta } from './entities/consulta.entity';
import { ConsultasService } from './consultas.service';
import { ConsultasController } from './consultas.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Consulta]),
    forwardRef(() => EvaluacionesModule),
    DiagnosticosModule,
    ManifestacionesModule,
    PacientesModule,
  ],
  controllers: [ConsultasController],
  providers: [ConsultasService],
  exports: [ConsultasService],
})
export class ConsultasModule {}
