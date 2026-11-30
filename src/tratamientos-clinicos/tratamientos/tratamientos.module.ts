import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EvaluacionesModule } from '../../evaluaciones-clinicos/evaluaciones/evaluaciones.module';
import { TratamientosController } from './tratamientos.controller';
import { TratamientosService } from './tratamientos.service';
import { Tratamiento } from './entities/tratamiento.entity';
import { TratamientoProducto } from './entities/tratamiento-producto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tratamiento, TratamientoProducto]), EvaluacionesModule],
  controllers: [TratamientosController],
  providers: [TratamientosService],
  exports: [TratamientosService],
})
export class TratamientosModule {}
