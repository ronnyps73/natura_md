import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { withDatabaseConflict } from 'src/common/utils/with-database-conflict';
import { CreateArchivoDto } from './dto/create-archivo.dto';
import { Archivo } from './entities/archivo.entity';
import { FilesFtpService } from 'src/files-ftp/files-ftp.service';
import { FtpUploadResult } from 'src/files-ftp/interfaces/ftp-upload-result.interface';

@Injectable()
export class ArchivosService {
  constructor(
    @InjectRepository(Archivo)
    private readonly archivoRepository: Repository<Archivo>,
    private readonly filesFtpService: FilesFtpService,
  ) {}

  async create(createArchivoDto: CreateArchivoDto): Promise<Archivo> {
    const archivo = this.archivoRepository.create(createArchivoDto);
    return withDatabaseConflict(() => this.archivoRepository.save(archivo));
  }

  findByEntidad(entidadId: string, entidadTipo: string): Promise<Archivo[]> {
    return this.archivoRepository.find({
      where: { entidadId, entidadTipo },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }

  async upload(files: Express.Multer.File[]): Promise<FtpUploadResult[]> {
    const results: FtpUploadResult[] = [];

    for (const file of files) {
      results.push(await this.filesFtpService.upload(file));
    }

    return results;
  }

  async read(filename: string): Promise<Buffer> {
    return this.filesFtpService.read(filename);
  }

  async download(filename: string): Promise<Buffer> {
    return this.filesFtpService.download(filename);
  }

  async delete(filename: string) {
    return this.filesFtpService.delete(filename);
  }
}
