import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Paginated,
  paginate,
} from '../../common/dto/pagination-query.dto';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { EvaluacionesService } from '../../evaluaciones-clinicos/evaluaciones/evaluaciones.service';
import { CreateProtocoloDoctorDto } from './dto/create-protocolo-doctor.dto';
import { GetProtocolosDoctorsDto } from './dto/get-protocolos-doctors.dto';
import { UpdateProtocoloDoctorDto } from './dto/update-protocolo-doctor.dto';
import { ProtocoloDoctor } from './entities/protocolo-doctor.entity';
import { ProtocoloDoctorListItem } from './interfaces/protocolo-doctor-list-item.interface';

@Injectable()
export class ProtocolosDoctorsService {
  constructor(
    @InjectRepository(ProtocoloDoctor)
    private readonly protocoloRepository: Repository<ProtocoloDoctor>,
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  async create(dto: CreateProtocoloDoctorDto): Promise<ProtocoloDoctorListItem> {
    const { evaluacionId, ...dataProtocolo } = dto;
    const evaluacion = await this.evaluacionesService.findOne(dto.evaluacionId);
    const protocolo = this.protocoloRepository.create({
      ...dataProtocolo,
      evaluacion
    });

    await withDatabaseConflict(() => this.protocoloRepository.save(protocolo));
    return this.findOne(protocolo.id);
  }

  async findAll(
    query: GetProtocolosDoctorsDto,
  ): Promise<Paginated<ProtocoloDoctorListItem>> {
    const { page, limit, search, evaluacionId } = query;
    const qb = this.protocoloRepository
      .createQueryBuilder('proto')
      .leftJoinAndSelect('proto.evaluacion', 'eva')
      .leftJoinAndSelect('eva.consulta', 'consul')
      .leftJoinAndSelect('eva.diagnostico', 'diag')
      .leftJoinAndSelect('diag.diagnosticoManifestaciones', 'diagMani')
      .leftJoinAndSelect('diagMani.manifestacion', 'manifestacion');

    if (search?.trim()) {
      qb.andWhere(
        '(LOWER(proto.condicion) LIKE LOWER(:search)',
        { search: `%${search.trim()}%` },
      );
    }
    if (evaluacionId !== undefined) {
      qb.andWhere('eva.id = :evaluacionId', { evaluacionId });
    }

    const [protocolos, total] = await qb
      .select([
        'proto.id',
        'proto.condicion',
        'proto.contenido',
        'proto.fuente',
        'proto.version',
        'proto.activo',
        'eva.id',
        'eva.sugerencia',
        'consul.id',
        'consul.motivo',
        'consul.observacion',
        'diag.id',
        'diag.nombre',
        'diag.slug',
        'diag.grupo',
        'diag.orden',
        'diagMani.id',
        'diagMani.sugerencia',
        'manifestacion.id',
        'manifestacion.nombre',
        'manifestacion.fuente',
        'manifestacion.estado',
        'manifestacion.tipo',
      ])
      .orderBy('proto.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const data = protocolos.map((protocolo) => this.toListItem(protocolo));

    return paginate(data, total, page, limit);
  }

  async findOne(id: number): Promise<ProtocoloDoctorListItem> {
    const protocolo = await this.protocoloRepository.findOne({
      where: { id },
      relations: {
        evaluacion: {
          consulta: true,
          diagnostico: {
            diagnosticoManifestaciones: { manifestacion: true },
          },
        },
      },
    });
    if (!protocolo) {
      throw new NotFoundException(`No se encontró el protocolo de doctor ${id}.`);
    }
    return this.toListItem(protocolo);
  }

  async update(
    id: number,
    dto: UpdateProtocoloDoctorDto,
  ): Promise<ProtocoloDoctorListItem> {
    const protocolo = await this.findOneEntity(id);
    if (dto.condicion !== undefined) protocolo.condicion = dto.condicion;
    if (dto.contenido !== undefined) protocolo.contenido = dto.contenido;
    if (dto.fuente !== undefined) protocolo.fuente = dto.fuente;
    if (dto.version !== undefined) protocolo.version = dto.version;
    if (dto.activo !== undefined) protocolo.activo = dto.activo;
    if (dto.evaluacionId !== undefined) {
      protocolo.evaluacion = await this.evaluacionesService.findOne(
        dto.evaluacionId,
      );
    }

    await withDatabaseConflict(() => this.protocoloRepository.save(protocolo));
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const protocolo = await this.findOneEntity(id);
    await withDatabaseConflict(() =>
      this.protocoloRepository.remove(protocolo),
    );
  }

  private async findOneEntity(id: number): Promise<ProtocoloDoctor> {
    const protocolo = await this.protocoloRepository.findOneBy({ id });
    if (!protocolo) {
      throw new NotFoundException(`No se encontró el protocolo de doctor ${id}.`);
    }
    return protocolo;
  }

  private toListItem(protocolo: ProtocoloDoctor): ProtocoloDoctorListItem {
    const { evaluacion } = protocolo;
    const { diagnostico } = evaluacion;

    return {
      id: protocolo.id,
      condicion: protocolo.condicion,
      contenido: protocolo.contenido,
      fuente: protocolo.fuente,
      version: protocolo.version,
      activo: protocolo.activo,
      evaluacion: {
        id: evaluacion.id,
        sugerencia: evaluacion.sugerencia,
        consulta: {
          id: evaluacion.consulta.id,
          motivo: evaluacion.consulta.motivo ?? null,
          observacion: evaluacion.consulta.observacion ?? null,
        },
        diagnostico: {
          id: diagnostico.id,
          nombre: diagnostico.nombre,
          slug: diagnostico.slug,
          grupo: diagnostico.grupo ?? null,
          orden: diagnostico.orden,
          manifestaciones: diagnostico.diagnosticoManifestaciones.map(
            ({ manifestacion, sugerencia }) => ({
              id: manifestacion.id,
              nombre: manifestacion.nombre,
              fuente: manifestacion.fuente ?? null,
              estado: manifestacion.estado,
              tipo: manifestacion.tipo,
              sugerencia: sugerencia ?? null,
            }),
          ),
        },
      },
    };
  }
}
