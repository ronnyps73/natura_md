import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Diagnostico } from '../../catalogos-clinicos/diagnosticos/entities/diagnostico.entity';
import { DiagnosticosService } from '../../catalogos-clinicos/diagnosticos/diagnosticos.service';
import { DiagnosticoManifestacion } from '../../catalogos-clinicos/diagnosticos/entities/diagnostico-manifestacion.entity';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { Consulta } from '../consultas/entities/consulta.entity';
import { ConsultasService } from '../consultas/consultas.service';
import { EvaluacionManifestacion } from '../evaluaciones-manifestaciones/entities/evaluacion-manifestacion.entity';
import { Evaluacion as EvaluacionPersonalizada } from './interfaces/evaluacion.interface';
import { EvaluacionRelacionesMinimalAll } from './interfaces/evaluacion-relaciones.interface';
import { EvaluacionConProductos } from './interfaces/evaluacion-productos.interface';
import { CreateEvaluacionDto } from './dto/create-evaluacion.dto';
import { UpdateEvaluacionDto } from './dto/update-evaluacion.dto';
import { Evaluacion } from './entities/evaluacion.entity';
import { calcularEdad } from './helpers/evaluacion.helper';

@Injectable()
export class EvaluacionesService {
  constructor(
    @InjectRepository(Evaluacion)
    private readonly evaluacionRepository: Repository<Evaluacion>,
    @InjectRepository(EvaluacionManifestacion)
    private readonly evaluacionManifestacionRepository: Repository<EvaluacionManifestacion>,
    @Inject(forwardRef(() => ConsultasService))
    private readonly consultasService: ConsultasService,
    private readonly diagnosticosService: DiagnosticosService,
  ) {}

  async create(dto: CreateEvaluacionDto): Promise<Evaluacion> {
    const consulta = await this.consultasService.findOne(String(dto.consultaId));
    const diagnostico = await this.diagnosticosService.findOne(dto.diagnosticoId);
    const existente = await this.evaluacionRepository.findOne({
      where: {
        consulta: { id: consulta.id },
        diagnostico: { id: diagnostico.id },
      },
      select: { id: true },
    });
    if (existente) {
      throw new ConflictException(
        'Ya existe una evaluación para esta consulta y diagnóstico.',
      );
    }

    const evaluacion = this.evaluacionRepository.create({
      consulta,
      diagnostico,
      sugerencia: dto.sugerencia
    });
    const saved = await withDatabaseConflict(() =>
      this.evaluacionRepository.save(evaluacion),
    );
    return this.findOne(saved.id);
  }

  findAll(): Promise<Evaluacion[]> {
    return this.evaluacionRepository.find({
      relations: { consulta: true, diagnostico: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: { consulta: true },
    });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }
    return evaluacion;
  }

  async findOneWithRelations(id: number): Promise<Evaluacion> {
    return this.findWithRelations(Number(id));
  }

  async findOneWithRelationsMinimalAll(
    id: number,
  ): Promise<EvaluacionRelacionesMinimalAll> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: {
        consulta: { paciente: true },
        diagnostico: true,
        evaluacionesManifestaciones: {
          diagnosticoManifestacion: { manifestacion: true },
        },
        plan: { recomendaciones: true },
      },
      order: { evaluacionesManifestaciones: { id: 'ASC' } },
      select: {
        id: true,
        sugerencia: true,
        consulta: {
          id: true,
          paciente: {
            id: true,
            nombre: true,
            genero: true,
            peso: true,
            altura: true,
            alergias: true,
            fechaNacimiento: true,
          },
        },
        diagnostico: {
          id: true,
          nombre: true,
          slug: true,
          grupo: true,
        },
        plan: {
          id: true,
          notas: true,
          seguimiento: true,
          recomendaciones: {
            id: true,
            tipo: true,
            titulo: true,
            contenido: true,
          },
        },
        evaluacionesManifestaciones: {
          id: true,
          diagnosticoManifestacion: {
            id: true,
            manifestacion: {
              id: true,
              nombre: true,
              tipo: true,
            },
          },
        },
      },
    });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }

    const categorias = {
      sintomas: [] as string[],
      habitos: [] as string[],
      emociones: [] as string[],
    };
    for (const { diagnosticoManifestacion } of evaluacion.evaluacionesManifestaciones) {
      const manifestacion = diagnosticoManifestacion.manifestacion;
      categorias[manifestacion.tipo].push(manifestacion.nombre);
    }

    const paciente = evaluacion.consulta.paciente;
    const diagnostico = evaluacion.diagnostico;
    const imc =
      paciente.peso != null && paciente.altura != null &&
      paciente.peso > 0 && paciente.altura > 0
        ? Number((paciente.peso / (paciente.altura / 100) ** 2).toFixed(1))
        : null;
    return {
      paciente: {
        id: paciente.id,
        nombre: paciente.nombre,
        genero: paciente.genero,
        peso: paciente.peso,
        altura: paciente.altura,
        imc,
        alergias: paciente.alergias?.trim() ? paciente.alergias : null,
        edad: paciente.fechaNacimiento
          ? calcularEdad(new Date(paciente.fechaNacimiento))
          : null,
      },
      diagnostico: [
        {
          id: String(diagnostico.id),
          nombre: diagnostico.nombre,
          slug: diagnostico.slug,
          grupo: diagnostico.grupo?.trim() ? diagnostico.grupo : null,
          sintomas: categorias.sintomas,
          habitos: categorias.habitos,
          emociones: categorias.emociones,
          sugerencia: evaluacion.sugerencia?.trim() ? evaluacion.sugerencia : null,
        },
      ],
      plan: evaluacion.plan
        ? {
            id: evaluacion.plan.id,
            notas: evaluacion.plan.notas,
            seguimiento: evaluacion.plan.seguimiento,
            recomendaciones: evaluacion.plan.recomendaciones.map(
              ({ id, tipo, titulo, contenido }) => ({
                id,
                tipo,
                titulo,
                contenido,
              }),
            ),
          }
        : null,
    };
  }

  async findOneWithRelationsMinimal(id: number): Promise<EvaluacionPersonalizada> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: {
        consulta: { paciente: true },
        diagnostico: true,
        evaluacionesManifestaciones: {
          diagnosticoManifestacion: { manifestacion: true },
        },
      },
      order: { evaluacionesManifestaciones: { id: 'ASC' } },
      select: {
        id: true,
        sugerencia: true,
        consulta: {
          id: true,
          paciente: {
            id: true,
            nombre: true,
            genero: true,
            peso: true,
            altura: true,
            alergias: true,
            fechaNacimiento: true,
          },
        },
        diagnostico: {
          id: true,
          nombre: true,
          slug: true,
          grupo: true,
        },
        evaluacionesManifestaciones: {
          id: true,
          diagnosticoManifestacion: {
            id: true,
            manifestacion: {
              id: true,
              nombre: true,
              tipo: true,
            },
          },
        },
      },
    });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }

    const categorias = {
      sintomas: [] as string[],
      habitos: [] as string[],
      emociones: [] as string[],
    };
    for (const { diagnosticoManifestacion } of evaluacion.evaluacionesManifestaciones) {
      const manifestacion = diagnosticoManifestacion.manifestacion;
      categorias[manifestacion.tipo].push(manifestacion.nombre);
    }

    const paciente = evaluacion.consulta.paciente;
    const diagnostico = evaluacion.diagnostico;
    return {
      paciente: {
        id: paciente.id,
        nombre: paciente.nombre,
        ...(paciente.genero != null ? { genero: paciente.genero } : {}),
        ...(paciente.peso != null ? { peso: paciente.peso } : {}),
        ...(paciente.altura != null ? { altura: paciente.altura } : {}),  
        ...(paciente.alergias?.trim() ? { alergias: paciente.alergias } : {}),
        ...(paciente.fechaNacimiento ? { edad: calcularEdad(new Date(paciente.fechaNacimiento)) } : {}),
      },
      manifestaciones: [
        {
          id: String(diagnostico.id),
          nombre: diagnostico.nombre,
          slug: diagnostico.slug,
          ...(diagnostico.grupo?.trim() ? { grupo: diagnostico.grupo } : {}),
          ...(categorias.sintomas.length ? { sintomas: categorias.sintomas } : {}),
          ...(categorias.habitos.length ? { habitos: categorias.habitos } : {}),
          ...(categorias.emociones.length ? { emociones: categorias.emociones } : {}),
          ...(evaluacion.sugerencia?.length ? { sugerencia: evaluacion.sugerencia } : {}),
        },
      ],
    };
  }

  async findOneWithProducts(id: number): Promise<EvaluacionConProductos> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: {
        consulta: true,
        diagnostico: {
          productos: true,
        },
        evaluacionesManifestaciones: {
          diagnosticoManifestacion: { manifestacion: true },
        },
      },
    });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }

    const { diagnostico } = evaluacion;
    const manifestaciones: EvaluacionConProductos['diagnostico']['manifestaciones'] = {
      sintomas: [],
      habitos: [],
      emociones: [],
    };
    for (const {
      diagnosticoManifestacion,
    } of evaluacion.evaluacionesManifestaciones) {
      const { manifestacion } = diagnosticoManifestacion;
      manifestaciones[manifestacion.tipo].push({
        id: manifestacion.id,
        nombre: manifestacion.nombre,
        fuente: manifestacion.fuente ?? null,
        estado: manifestacion.estado,
      });
    }

    return {
      id: evaluacion.id,
      sugerencia: evaluacion.sugerencia,
      consulta: {
        id: evaluacion.consulta.id,
        fecha: evaluacion.consulta.fecha,
        motivo: evaluacion.consulta.motivo ?? null,
        observacion: evaluacion.consulta.observacion ?? null,
        estado: evaluacion.consulta.estado,
      },
      diagnostico: {
        id: diagnostico.id,
        nombre: diagnostico.nombre,
        slug: diagnostico.slug,
        grupo: diagnostico.grupo ?? null,
        resueltas: diagnostico.resueltas ?? null,
        medlineplus: diagnostico.medlineplus ?? null,
        orden: diagnostico.orden,
        activo: diagnostico.activo,
        manifestaciones,
        productos: diagnostico.productos.map((producto) => ({
          id: producto.id,
          wooCommerceId: producto.wooCommerceId,
          nombre: producto.nombre,
          descripcionCorta: producto.descripcionCorta,
          precio: producto.precio,
          activo: producto.activo,
        })),
      },
    };
  }

  async findOneWithDiagnostico(id: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: {
        diagnostico: {
          productos: true,
        }
      },
      select: {
        id: true,
        sugerencia: true,
        diagnostico: {
          id: true,
          nombre: true,
          slug: true,
          grupo: true,
          resueltas: true,
          productos: {
            id: true,
            wooCommerceId: true,
            nombre: true,
            descripcionCorta: true,
            precio: true,
            activo: true
          }
        }
      }
    });
    if(!evaluacion) throw new NotFoundException(`Evaluación con ID: ${id} no encontrado!`);
    return evaluacion;
  }

  async findOneWithTratamientos(id: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: {
        tratamientos: {
          tratamientoProductos: true
        }
      },
      select: {
        id: true,
        sugerencia: true,
        tratamientos: {
          id: true,
          notas: true,
          prioridad: true,
          estado: true,
          tratamientoProductos: {
            id: true,
            nombre: true,
            precio: true,
            indicaciones: true
          }
        }
      },
      order: {
        id: 'DESC'
      }
    });
    if(!evaluacion) throw new NotFoundException(`Evaluación con ID: ${id} no encontrado!`);
    return evaluacion;
  }

  async findOneWithPlanes(id: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      relations: {
        plan: { recomendaciones: true }
      },
      select: {
        id: true,
        sugerencia: true,
        plan: {
          id: true,
          notas: true,
          seguimiento: true,
          recomendaciones: {
            id: true,
            tipo: true,
            titulo: true,
            contenido: true
          }
        }
      }
    });
    if(!evaluacion) throw new NotFoundException(`Evaluación con ID: ${id} no encontrado!`);
    return evaluacion;
  }

  async update(id: number, dto: UpdateEvaluacionDto): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepository.findOneBy({ id: Number(id) });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }

    if (dto.sugerencia !== undefined) evaluacion.sugerencia = dto.sugerencia;
    await withDatabaseConflict(() => this.evaluacionRepository.save(evaluacion));
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const evaluacion = await this.evaluacionRepository.findOneBy({ id: Number(id) });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }
    await withDatabaseConflict(() => this.evaluacionRepository.remove(evaluacion));
  }

  /**------------------------------------------------------------ */

  async addDiagnosticosToConsulta(
    consulta: Consulta,
    diagnosticos: Diagnostico[],
  ): Promise<Evaluacion[]> {
    const existentes = await this.evaluacionRepository.find({
      where: { consulta: { id: consulta.id } },
      relations: { diagnostico: true },
    });
    const idsAsignados = new Set(existentes.map(({ diagnostico }) => diagnostico.id));
    const nuevas = diagnosticos
      .filter(({ id }) => !idsAsignados.has(id))
      .map((diagnostico) => this.evaluacionRepository.create({ consulta, diagnostico }));

    if (nuevas.length) {
      await withDatabaseConflict(() => this.evaluacionRepository.save(nuevas));
    }
    return this.evaluacionRepository.find({
      where: { consulta: { id: consulta.id } },
      relations: { diagnostico: true },
      order: { id: 'ASC' },
    });
  }

  async addManifestacionesToEvaluacion(
    consulta: Consulta,
    diagnostico: Diagnostico,
    diagnosticoManifestaciones: DiagnosticoManifestacion[],
  ): Promise<Evaluacion> {
    const evaluacion = await this.getOrCreateEvaluacion(consulta, diagnostico);
    await this.addEvaluacionManifestaciones(evaluacion, diagnosticoManifestaciones);
    return this.findWithRelations(evaluacion.id);
  }

  private async getOrCreateEvaluacion(
    consulta: Consulta,
    diagnostico: Diagnostico,
  ): Promise<Evaluacion> {
    let evaluacion = await this.evaluacionRepository.findOne({
      where: { consulta: { id: consulta.id }, diagnostico: { id: diagnostico.id } },
    });
    if (!evaluacion) {
      evaluacion = await withDatabaseConflict(() =>
        this.evaluacionRepository.save(
          this.evaluacionRepository.create({ consulta, diagnostico }),
        ),
      );
    }
    return evaluacion;
  }

  private async addEvaluacionManifestaciones(
    evaluacion: Evaluacion,
    diagnosticoManifestaciones: DiagnosticoManifestacion[],
  ): Promise<void> {
    if (!diagnosticoManifestaciones.length) return;
    const existentes = await this.evaluacionManifestacionRepository.find({
      where: {
        evaluacion: { id: evaluacion.id },
        diagnosticoManifestacion: {
          id: In(diagnosticoManifestaciones.map(({ id }) => id)),
        },
      },
      relations: { diagnosticoManifestacion: true },
    });
    const existentesIds = new Set(
      existentes.map(({ diagnosticoManifestacion }) => diagnosticoManifestacion.id),
    );
    const nuevas = diagnosticoManifestaciones
      .filter(({ id }) => !existentesIds.has(id))
      .map((diagnosticoManifestacion) =>
        this.evaluacionManifestacionRepository.create({
          evaluacion,
          diagnosticoManifestacion,
        }),
      );
    if (nuevas.length) {
      await withDatabaseConflict(() =>
        this.evaluacionManifestacionRepository.save(nuevas),
      );
    }
  }

  private async findWithRelations(id: number): Promise<Evaluacion> {
    const evaluacion = await this.evaluacionRepository.findOne({
      where: { id },
      order: { evaluacionesManifestaciones: { id: 'ASC' } },
      relations: {
        consulta: true,
        diagnostico: true,
        evaluacionesManifestaciones: {
          diagnosticoManifestacion: { manifestacion: true },
        },
      },
      select: {
        id: true, sugerencia: true,
        consulta: { id: true, fecha: true, motivo: true, observacion: true, estado: true },
        diagnostico: { id: true, nombre: true, slug: true, grupo: true, activo: true },
        evaluacionesManifestaciones: {
          id: true, observacion: true,
          diagnosticoManifestacion: { 
            id: true, sugerencia: true,
            manifestacion: {
              id: true, nombre: true, fuente: true, estado: true, tipo: true
            }
          }
        }
      }
    });
    if (!evaluacion) {
      throw new NotFoundException(`No se encontró la evaluación ${id}.`);
    }
    return evaluacion;
  }
}
