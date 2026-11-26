import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { CreateManifestacionDto } from './dto/create-manifestacion.dto';
import { QueryManifestacionesDto } from './dto/query-manifestaciones.dto';
import { UpdateManifestacionDto } from './dto/update-manifestacion.dto';
import { Manifestacion } from './entities/manifestacion.entity';

@Injectable()
export class ManifestacionesService {
  constructor(
    @InjectRepository(Manifestacion)
    private readonly manifestacionRepository: Repository<Manifestacion>,
  ) {}

  async create(dto: CreateManifestacionDto): Promise<Manifestacion> {
    const manifestacion = this.manifestacionRepository.create(dto);
    const saved = await withDatabaseConflict(() => this.manifestacionRepository.save(manifestacion));
    return this.findOne(String(saved.id));
  }

  findAll({ tipo }: QueryManifestacionesDto): Promise<Manifestacion[]> {
    const query = this.manifestacionRepository
      .createQueryBuilder('manifestacion')
      .leftJoinAndSelect('manifestacion.diagnosticoManifestaciones', 'diagnosticoManifestacion')
      .leftJoinAndSelect('diagnosticoManifestacion.diagnostico', 'diagnostico')
      .orderBy('manifestacion.id', 'ASC');
    if (tipo !== undefined) query.andWhere('manifestacion.tipo = :tipo', { tipo });
    return query
    .select([
      'manifestacion.id', 'manifestacion.nombre', 'manifestacion.fuente', 'manifestacion.estado',
      'manifestacion.tipo',
      'diagnosticoManifestacion.id', 'diagnosticoManifestacion.sugerencia',
      'diagnostico.id', 'diagnostico.nombre', 'diagnostico.slug', 'diagnostico.grupo', 'diagnostico.resueltas', 'diagnostico.medlineplus', 'diagnostico.activo'
    ])
    .getMany();
  }

  async findOne(id: string): Promise<Manifestacion> {
    const manifestacion = await this.manifestacionRepository.findOne({
      where: { id: Number(id) },
      relations: {
        diagnosticoManifestaciones: { diagnostico: true },
      },
      select: {
        id: true,
        nombre: true,
        fuente: true,
        estado: true,
        tipo: true,
        diagnosticoManifestaciones: {
          id: true,
          sugerencia: true,
          diagnostico: {
            id: true,
            nombre: true,
            slug: true,
            grupo: true,
            resueltas: true,
            medlineplus: true,
            activo: true
          }
        }
      }
    });
    if (!manifestacion) throw new NotFoundException(`No se encontró la manifestación ${id}.`);
    return manifestacion;
  }

  async update(id: string, dto: UpdateManifestacionDto): Promise<Manifestacion> {
    const manifestacion = await this.findOne(id);
    if (dto.nombre !== undefined) manifestacion.nombre = dto.nombre;
    if (dto.fuente !== undefined) manifestacion.fuente = dto.fuente;
    if (dto.estado !== undefined) manifestacion.estado = dto.estado;
    if (dto.tipo !== undefined) manifestacion.tipo = dto.tipo;
    await withDatabaseConflict(() => this.manifestacionRepository.save(manifestacion));
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const manifestacion = await this.findOne(id);
    await withDatabaseConflict(() => this.manifestacionRepository.remove(manifestacion));
  }

}
