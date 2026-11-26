import { Module } from '@nestjs/common';
import { DiagnosticosService } from './diagnosticos.service';
import { DiagnosticosController } from './diagnosticos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Diagnostico } from './entities/diagnostico.entity';
import { DiagnosticoManifestacion } from './entities/diagnostico-manifestacion.entity';
import { Alias } from '../alias/entities/alias.entity';
import { ManifestacionesModule } from '../manifestaciones/manifestaciones.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Diagnostico, DiagnosticoManifestacion, Alias]),
    ManifestacionesModule,
  ],
  controllers: [DiagnosticosController],
  providers: [DiagnosticosService],
  exports: [DiagnosticosService],
})
export class DiagnosticosModule {}
