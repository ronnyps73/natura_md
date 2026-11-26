import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Manifestacion } from './entities/manifestacion.entity';
import { ManifestacionesController } from './manifestaciones.controller';
import { ManifestacionesService } from './manifestaciones.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Manifestacion]),
  ],
  controllers: [ManifestacionesController],
  providers: [ManifestacionesService],
  exports: [ManifestacionesService],
})
export class ManifestacionesModule {}
