import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateLaboratorioDto } from './dto/create-laboratorio.dto';
import { UpdateLaboratorioDto } from './dto/update-laboratorio.dto';
import { FilesFtpService } from 'src/files-ftp/files-ftp.service';
import { FtpUploadResult } from 'src/files-ftp/interfaces/ftp-upload-result.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Laboratorio } from './entities/laboratorio.entity';
import { Repository } from 'typeorm';
import { withDatabaseConflict } from 'src/common/utils/with-database-conflict';
import { ArchivosService } from 'src/archivos/archivos/archivos.service';
import { CreateArchivoDto } from 'src/archivos/archivos/dto/create-archivo.dto';
import { Archivo } from 'src/archivos/archivos/entities/archivo.entity';
import { Evaluacion } from 'src/evaluaciones-clinicos/evaluaciones/entities/evaluacion.entity';

type LaboratorioConArchivos = Laboratorio & { archivos: Archivo[] };

@Injectable()
export class LaboratoriosService {
  constructor(
    @InjectRepository(Laboratorio)
    private readonly laboratorioRepository: Repository<Laboratorio>,
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepository: Repository<Evaluacion>,
    private readonly filesFtpService: FilesFtpService,
    private readonly archivosService: ArchivosService,
  ) {}

  async create(createLaboratorioDto: CreateLaboratorioDto, files: Express.Multer.File[]) {
    const { evaluacionId, ...dataLaboratorio } = createLaboratorioDto;
    
    const evaluacion = await this.evaluacionRepository.findOneBy({ id: evaluacionId })
    if (!evaluacion) throw new NotFoundException(`Evaluación con ID: ${evaluacionId} no encontrada`);

    const filesSaved: FtpUploadResult[] = await Promise.all(
      files.map((file) => this.filesFtpService.upload(file)),
    );
    if (!filesSaved.length) throw new BadRequestException('Archivos no guardados!');

    const laboratorio = this.laboratorioRepository.create(dataLaboratorio);
    const laboratorioSaved = await withDatabaseConflict(() =>
      this.laboratorioRepository.save({
        ...laboratorio,
        evaluacion
      }),
    );

    for (const fileSaved of filesSaved) {
      const archivoDto: CreateArchivoDto = {
        entidadId: laboratorioSaved.id,
        entidadTipo: Laboratorio.name,
        nombre: fileSaved.filename,
        nombreOriginal: fileSaved.originalName,
        rutaAlmacenamiento: fileSaved.path,
        tipoMime: fileSaved.mimeType,
        extension: fileSaved.extension,
        tamanoBytes: fileSaved.size,
      };
      await this.archivosService.create(archivoDto);
    }

    return {
      laboratorioSaved,
      files: filesSaved
    };
  }

  async findAll(): Promise<LaboratorioConArchivos[]> {
    const laboratorios = await this.laboratorioRepository.find({
      relations: {
        evaluacion: {
          diagnostico: true,
          consulta: true,
        },
      },
      order: {
        fechaToma: 'DESC',
        id: 'DESC',
      },
      select: {
        id: true,
        fechaToma: true,
        fechaResultado: true,
        tipoExamen: true,
        observacion: true,
        resultados: true,
        estado: true,
        evaluacion: {
          id: true,
          sugerencia: true,
          consulta: {
            id: true,
            fecha: true,
            motivo: true,
            observacion: true,
            estado: true
          },
          diagnostico: {
            id: true,
            nombre: true,
            slug: true,
            grupo: true
          }
        }
      }
    });

    return Promise.all(
      laboratorios.map(async (laboratorio) => ({
        ...laboratorio,
        archivos: await this.archivosService.findByEntidad(
          laboratorio.id,
          Laboratorio.name,
        ),
      })),
    );
  }

  async findOne(id: string): Promise<LaboratorioConArchivos> {
    const laboratorio = await this.laboratorioRepository.findOne({
      where: { id },
      relations: {
        evaluacion: {
          diagnostico: true,
          consulta: true,
        },
      },
      select: {
        id: true,
        fechaToma: true,
        fechaResultado: true,
        tipoExamen: true,
        observacion: true,
        resultados: true,
        estado: true,
        evaluacion: {
          id: true,
          sugerencia: true,
          consulta: {
            id: true,
            fecha: true,
            motivo: true,
            observacion: true,
            estado: true
          },
          diagnostico: {
            id: true,
            nombre: true,
            slug: true,
            grupo: true
          }
        }
      }
    });

    if (!laboratorio) {
      throw new NotFoundException(`No se encontró el laboratorio ${id}.`);
    }

    return {
      ...laboratorio,
      archivos: await this.archivosService.findByEntidad(id, Laboratorio.name),
    };
  }
}
