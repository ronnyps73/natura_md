import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Paginated,
  paginate,
} from '../../common/dto/pagination-query.dto';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { EvaluacionesService } from '../../evaluaciones-clinicos/evaluaciones/evaluaciones.service';
import { CreateTratamientoDto } from './dto/create-tratamiento.dto';
import { GetTratamientosDto } from './dto/get-tratamientos.dto';
import { UpdateTratamientoDto } from './dto/update-tratamiento.dto';
import { Tratamiento } from './entities/tratamiento.entity';

@Injectable()
export class TratamientosService {
  constructor(
    @InjectRepository(Tratamiento)
    private readonly tratamientoRepository: Repository<Tratamiento>,
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  async create(dto: CreateTratamientoDto) {
    const { evaluacionId, productsIds, ...datos } = dto;
    const evaluacion = await this.evaluacionesService.findOneWithProducts(evaluacionId);

    const products = evaluacion.diagnostico.productos;
    
    if(productsIds !== undefined) { //TODO: corregir
      const productsNotFound = products.find(product => productsIds.filter(productId => product.wooCommerceId !== productId));
      console.log(productsNotFound);
    }
    
    return products;

    const tratamiento = this.tratamientoRepository.create({
      ...datos,
      // evaluacion,
    });

    await withDatabaseConflict(() =>
      this.tratamientoRepository.save(tratamiento),
    );
    return this.findOne(tratamiento.id);
  }

  async findAll(query: GetTratamientosDto): Promise<Paginated<Tratamiento>> {
    const { page, limit, search, evaluacionId } = query;
    const qb = this.tratamientoRepository
      .createQueryBuilder('tratamiento')
      .leftJoinAndSelect('tratamiento.evaluacion', 'evaluacion');

    if (search?.trim()) {
      qb.andWhere('LOWER(tratamiento.notas) LIKE LOWER(:search)', {
        search: `%${search.trim()}%`,
      });
    }
    if (evaluacionId !== undefined) {
      qb.andWhere('evaluacion.id = :evaluacionId', { evaluacionId });
    }

    const [tratamientos, total] = await qb
      .orderBy('tratamiento.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return paginate(tratamientos, total, page, limit);
  }

  async findOne(id: number): Promise<Tratamiento> {
    const tratamiento = await this.tratamientoRepository.findOne({
      where: { id },
      relations: { evaluacion: true },
    });
    if (!tratamiento) {
      throw new NotFoundException(`No se encontró el tratamiento ${id}.`);
    }
    return tratamiento;
  }

  async update(id: number, dto: UpdateTratamientoDto): Promise<Tratamiento> {
    const tratamiento = await this.findOne(id);
    if (dto.notas !== undefined) tratamiento.notas = dto.notas;
    if (dto.prioridad !== undefined) tratamiento.prioridad = dto.prioridad;
    if (dto.estado !== undefined) tratamiento.estado = dto.estado;
    if (dto.evaluacionId !== undefined) {
      tratamiento.evaluacion = await this.evaluacionesService.findOne(
        dto.evaluacionId,
      );
    }

    await withDatabaseConflict(() =>
      this.tratamientoRepository.save(tratamiento),
    );
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const tratamiento = await this.findOne(id);
    await withDatabaseConflict(() =>
      this.tratamientoRepository.remove(tratamiento),
    );
  }
}
