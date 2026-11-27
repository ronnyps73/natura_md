import { Module } from '@nestjs/common';
import { AliasModule } from './alias/alias.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { DiagnosticosModule } from './diagnosticos/diagnosticos.module';
import { ManifestacionesModule } from './manifestaciones/manifestaciones.module';
import { ProductosModule } from './productos/productos.module';

@Module({
  imports: [
    DiagnosticosModule,
    AliasModule,
    ManifestacionesModule,
    CatalogosModule,
    ProductosModule,
  ],
  exports: [
    DiagnosticosModule,
    AliasModule,
    ManifestacionesModule,
    CatalogosModule,
    ProductosModule,
  ],
})
export class CatalogosClinicosModule {}
