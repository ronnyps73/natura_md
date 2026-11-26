import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EvaluacionesModule } from '../../evaluaciones-clinicos/evaluaciones/evaluaciones.module';
import { Plane } from './entities/plane.entity';
import { PlanesService } from './planes.service';
import { PlanesController } from './planes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Plane]), EvaluacionesModule],
  controllers: [PlanesController],
  providers: [PlanesService],
  exports: [PlanesService]
})
export class PlanesModule {}
