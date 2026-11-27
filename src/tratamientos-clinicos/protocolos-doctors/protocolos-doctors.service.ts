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

@Injectable()
export class ProtocolosDoctorsService {
  constructor(
    @InjectRepository(ProtocoloDoctor)
    private readonly protocoloRepository: Repository<ProtocoloDoctor>,
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  async create(dto: CreateProtocoloDoctorDto): Promise<ProtocoloDoctor> {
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
  ): Promise<Paginated<ProtocoloDoctor>> {
    const { page, limit, search, evaluacionId } = query;
    const qb = this.protocoloRepository
      .createQueryBuilder('protocolo')
      .leftJoinAndSelect('protocolo.evaluacion', 'evaluacion');

    if (search?.trim()) {
      qb.andWhere(
        '(LOWER(protocolo.condicion) LIKE LOWER(:search)',
        { search: `%${search.trim()}%` },
      );
    }
    if (evaluacionId !== undefined) {
      qb.andWhere('evaluacion.id = :evaluacionId', { evaluacionId });
    }

    const [protocolos, total] = await qb
      .orderBy('protocolo.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return paginate(protocolos, total, page, limit);
  }

  async findOne(id: number): Promise<ProtocoloDoctor> {
    const protocolo = await this.protocoloRepository.findOne({
      where: { id },
      relations: { evaluacion: true },
    });
    if (!protocolo) {
      throw new NotFoundException(`No se encontró el protocolo de doctor ${id}.`);
    }
    return protocolo;
  }

  async update(
    id: number,
    dto: UpdateProtocoloDoctorDto,
  ): Promise<ProtocoloDoctor> {
    const protocolo = await this.findOne(id);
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
    const protocolo = await this.findOne(id);
    await withDatabaseConflict(() =>
      this.protocoloRepository.remove(protocolo),
    );
  }
}
