import { Module } from '@nestjs/common';
import { CatalogosService } from './catalogos.service';
import { CatalogosController } from './catalogos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Manifestacion } from '../manifestaciones/entities/manifestacion.entity';
import { Diagnostico } from '../diagnosticos/entities/diagnostico.entity';
import { DiagnosticoManifestacion } from '../diagnosticos/entities/diagnostico-manifestacion.entity';
import { Alias } from 'typeorm/query-builder/Alias.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Manifestacion,
      Diagnostico,
      DiagnosticoManifestacion,
      Alias,
    ]),
  ],
  controllers: [CatalogosController],
  providers: [CatalogosService],
})
export class CatalogosModule {}
