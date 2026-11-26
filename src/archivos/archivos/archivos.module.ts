import { Module } from '@nestjs/common';
import { ArchivosService } from './archivos.service';
import { ArchivosController } from './archivos.controller';
import { FilesFtpModule } from 'src/files-ftp/files-ftp.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Archivo } from './entities/archivo.entity';

@Module({
  controllers: [ArchivosController],
  providers: [ArchivosService],
  imports: [
    TypeOrmModule.forFeature([
      Archivo
    ]),
    FilesFtpModule
  ],
  exports: [ArchivosService],
})
export class ArchivosModule {}
