import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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
import { TratamientoProducto } from './entities/tratamiento-producto.entity';
import { CreateTratamientoProductoDto } from './dto/create-tratamiento-producto.dto';

@Injectable()
export class TratamientosService {
  constructor(
    @InjectRepository(Tratamiento)
    private readonly tratamientoRepository: Repository<Tratamiento>,
    @InjectRepository(TratamientoProducto)
    private readonly tratamientoProductoRepository: Repository<TratamientoProducto>,
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  async create(dto: CreateTratamientoDto) {
    const { evaluacionId, ...datos } = dto;
    const evaluacion = await this.evaluacionesService.findOne(evaluacionId);

    // const products = evaluacion.diagnostico.productos;
    
    // if(productsWoocommerceIds !== undefined) {
    //   const foundIds = new Set(products.map(product => Number(product.wooCommerceId)));
    //   const productsNotFound = productsWoocommerceIds.filter(productsWoocommerceId => !foundIds.has(productsWoocommerceId));
    //   if(productsNotFound.length) {
    //     throw new NotFoundException(`Productos con IDs no encontrados: [${productsNotFound.join(',  ')}]`)
    //   } 
    // }

    // const tratamientoProductosCreated = Promise.all(
    //   products.map(product => this.tratamientoProductoRepository.create({
    //     wooCommerceId: product.wooCommerceId,
    //     nombre: product.nombre,
    //     precio: product.precio,
    //     // indicaciones
    //   }))
    // );

    const tratamiento = this.tratamientoRepository.create({
      ...datos,
      evaluacion
    })
  
    await withDatabaseConflict(() =>
      this.tratamientoRepository.save(tratamiento),
    );
    return this.findOne(tratamiento.id);
  }

  async createProductToTratamiento(tratamientoId: number, dto: CreateTratamientoProductoDto) {
    const { indicaciones, wooCommerceId } = dto;
    const tratamiento = await this.findOne(tratamientoId);
    const tratamientoProducto = await this.tratamientoProductoRepository.findOne({
      where: { wooCommerceId, tratamiento: { id: tratamiento.id} }
    });
    
    if(tratamientoProducto) throw new BadRequestException(`Producto ${wooCommerceId} ya agregado a este tratamiento`);

    const productos = tratamiento.evaluacion.diagnostico.productos;
    const producto = productos.find( producto => Number(producto.wooCommerceId) === wooCommerceId);
    if(!producto) throw new BadRequestException(`Producto con ID: ${wooCommerceId} no disponible para este tratamiento`);

    const tratamientoProductoCreated = this.tratamientoProductoRepository.create({
      wooCommerceId: producto.wooCommerceId,
      nombre: producto.nombre,
      precio: producto.precio,
      indicaciones,
      tratamiento
    });
    
    await withDatabaseConflict(() =>
      this.tratamientoProductoRepository.save(tratamientoProductoCreated),
    );
    return this.findOneWithProductos(tratamientoId);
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
      relations: { 
        evaluacion: {
          diagnostico: {
            productos: true
          }
        },
        tratamientoProductos: true,
      },
      order: { createdAt: 'DESC'},
    });
    if (!tratamiento) {
      throw new NotFoundException(`No se encontró el tratamiento ${id}.`);
    }
    return tratamiento;
  }

  async findOneWithProductos(id: number): Promise<Tratamiento> {
    const tratamiento = await this.tratamientoRepository.findOne({
      where: { id },
      relations: { 
        tratamientoProductos: true,
      },
      order: { createdAt: 'DESC'},
      select: {
        id: true,
        notas: true,
        prioridad: true,
        estado: true,
        tratamientoProductos: {
          wooCommerceId: true,
          nombre: true,
          precio: true,
          indicaciones: true,
        }
      }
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
