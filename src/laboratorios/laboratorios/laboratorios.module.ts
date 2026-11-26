import { Module } from '@nestjs/common';
import { LaboratoriosService } from './laboratorios.service';
import { LaboratoriosController } from './laboratorios.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Evaluacion } from 'src/evaluaciones-clinicos/evaluaciones/entities/evaluacion.entity';
import { Laboratorio } from './entities/laboratorio.entity';
import { FilesFtpModule } from 'src/files-ftp/files-ftp.module';
import { ArchivosModule } from 'src/archivos/archivos/archivos.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Laboratorio,
      Evaluacion
    ]),
    FilesFtpModule,
    ArchivosModule,
  ],
  controllers: [LaboratoriosController],
  providers: [LaboratoriosService],
})
export class LaboratoriosModule {}
