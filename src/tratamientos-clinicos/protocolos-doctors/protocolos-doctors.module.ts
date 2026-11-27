import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EvaluacionesModule } from '../../evaluaciones-clinicos/evaluaciones/evaluaciones.module';
import { ProtocolosDoctorsController } from './protocolos-doctors.controller';
import { ProtocolosDoctorsService } from './protocolos-doctors.service';
import { ProtocoloDoctor } from './entities/protocolo-doctor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProtocoloDoctor]), EvaluacionesModule],
  controllers: [ProtocolosDoctorsController],
  providers: [ProtocolosDoctorsService],
  exports: [ProtocolosDoctorsService],
})
export class ProtocolosDoctorsModule {}
