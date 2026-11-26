import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EvaluacionesService } from '../../evaluaciones-clinicos/evaluaciones/evaluaciones.service';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { CreatePlaneDto } from './dto/create-plane.dto';
import { UpdatePlaneDto } from './dto/update-plane.dto';
import { Plane } from './entities/plane.entity';
import { Plan } from './interfaces/plan.interface';

@Injectable()
export class PlanesService {
  constructor(
    @InjectRepository(Plane)
    private readonly planeRepository: Repository<Plane>,
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  async create(createPlaneDto: CreatePlaneDto): Promise<Plane> {
    const { evaluacionId, notas, seguimiento } = createPlaneDto;
    const planExistente = await this.findByEvaluacionId(
      evaluacionId,
    );
    if (planExistente) {
      throw new BadRequestException(
        `Ya existe un plan para la evaluación con ID: ${evaluacionId}.`,
      );
    }
    
    const evaluacion = await this.evaluacionesService.findOne(evaluacionId);
    const plane = this.planeRepository.create({
      notas,
      seguimiento,
      evaluacion,
    });
    const saved = await withDatabaseConflict(() => this.planeRepository.save(plane));
    return this.findOne(saved.id);
  }

  findAll(): Promise<Plane[]> {
    return this.planeRepository.find({  
      relations: { evaluacion: true, recomendaciones: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Plane> {
    const plane = await this.planeRepository.findOne({
      where: { id },
      relations: { evaluacion: true, recomendaciones: true },
    });
    if (!plane) {
      throw new NotFoundException(`No se encontró el plan ${id}.`);
    }
    return plane;
  }

  async findOneWitRelationsMinimal(id: number): Promise<Plan> {
    const plane = await this.planeRepository.findOne({
      where: { id },
      relations: { recomendaciones: true },
    });
    if (!plane) {
      throw new NotFoundException(`No se encontró el plan ${id}.`);
    }
    return {
      notas: plane.notas,
      seguimiento: plane.seguimiento as unknown as Plan['seguimiento'],
      recomendaciones: plane.recomendaciones.map(
        ({ tipo, titulo, contenido }) => ({ tipo, titulo, contenido }),
      ),
    };
  }

  findByEvaluacionId(id: number): Promise<Plane | null> {
    return this.planeRepository.findOne({
      where: { evaluacion: { id } },
      relations: { recomendaciones: true },
    });
  }

  findByConsultaId(consultaId: number | string): Promise<Plane[]> {
    return this.planeRepository.find({
      where: { evaluacion: { consulta: { id: String(consultaId) } } },
      relations: { recomendaciones: true },
    });
  }

  async update(id: number, updatePlaneDto: UpdatePlaneDto): Promise<Plane> {
    const plane = await this.findOne(id);
    if (updatePlaneDto.notas !== undefined) {
      plane.notas = updatePlaneDto.notas;
    }
    if (updatePlaneDto.seguimiento !== undefined) {
      plane.seguimiento = updatePlaneDto.seguimiento;
    }
    if (updatePlaneDto.evaluacionId !== undefined) {
      plane.evaluacion = await this.evaluacionesService.findOne(updatePlaneDto.evaluacionId);
    }

    await withDatabaseConflict(() => this.planeRepository.save(plane));
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const plane = await this.findOne(id);
    await withDatabaseConflict(() => this.planeRepository.remove(plane));
  }
}
