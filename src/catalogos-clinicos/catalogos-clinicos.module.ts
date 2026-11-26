import { Module } from '@nestjs/common';
import { AliasModule } from './alias/alias.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { DiagnosticosModule } from './diagnosticos/diagnosticos.module';
import { ManifestacionesModule } from './manifestaciones/manifestaciones.module';

@Module({
  imports: [
    DiagnosticosModule,
    AliasModule,
    ManifestacionesModule,
    CatalogosModule,
  ],
  exports: [
    DiagnosticosModule,
    AliasModule,
    ManifestacionesModule,
    CatalogosModule,
  ],
})
export class CatalogosClinicosModule {}
