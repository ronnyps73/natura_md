import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { PlanesService } from '../planes/planes.service';
import { CreateRecomendacionDto } from './dto/create-recomendacion.dto';
import { UpdateRecomendacionDto } from './dto/update-recomendacion.dto';
import { Recomendacion } from './entities/recomendacion.entity';

@Injectable()
export class RecomendacionesService {
  constructor(
    @InjectRepository(Recomendacion)
    private readonly recomendacionRepository: Repository<Recomendacion>,
    private readonly planesService: PlanesService,
  ) {}

  async create(dto: CreateRecomendacionDto): Promise<Recomendacion> {
    const plan = await this.planesService.findOne(dto.planId);
    const recomendacion = this.recomendacionRepository.create({
      tipo: dto.tipo,
      titulo: dto.titulo,
      contenido: dto.contenido,
      plan,
    });
    const saved = await withDatabaseConflict(() =>
      this.recomendacionRepository.save(recomendacion),
    );
    return this.findOne(saved.id);
  }

  findAll(): Promise<Recomendacion[]> {
    return this.recomendacionRepository.find({
      relations: { plan: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Recomendacion> {
    const recomendacion = await this.recomendacionRepository.findOne({
      where: { id },
      relations: { plan: true },
    });
    if (!recomendacion) {
      throw new NotFoundException(`No se encontró la recomendación ${id}.`);
    }
    return recomendacion;
  }

  async update(id: number, dto: UpdateRecomendacionDto): Promise<Recomendacion> {
    const recomendacion = await this.findOne(id);
    if (dto.tipo !== undefined) recomendacion.tipo = dto.tipo;
    if (dto.titulo !== undefined) recomendacion.titulo = dto.titulo;
    if (dto.contenido !== undefined) recomendacion.contenido = dto.contenido;
    if (dto.planId !== undefined) {
      recomendacion.plan = await this.planesService.findOne(dto.planId);
    }

    await withDatabaseConflict(() =>
      this.recomendacionRepository.save(recomendacion),
    );
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const recomendacion = await this.findOne(id);
    await withDatabaseConflict(() =>
      this.recomendacionRepository.remove(recomendacion),
    );
  }
}
