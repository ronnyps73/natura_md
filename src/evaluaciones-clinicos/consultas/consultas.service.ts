import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DiagnosticosService } from '../../catalogos-clinicos/diagnosticos/diagnosticos.service';
import { DiagnosticoManifestacion } from '../../catalogos-clinicos/diagnosticos/entities/diagnostico-manifestacion.entity';
import { ManifestacionesService } from '../../catalogos-clinicos/manifestaciones/manifestaciones.service';
import { TipoManifestacion } from '../../catalogos-clinicos/manifestaciones/entities/manifestacion.entity';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { PacientesService } from '../../pacientes/pacientes.service';
import { Evaluacion } from '../evaluaciones/entities/evaluacion.entity';
import { EvaluacionManifestacion } from '../evaluaciones-manifestaciones/entities/evaluacion-manifestacion.entity';
import { EvaluacionesService } from '../evaluaciones/evaluaciones.service';
import { AddDiagnosticosConsultaDto } from './dto/add-diagnosticos-consulta.dto';
import { AddItemsDiagnosticoConsultaDto } from './dto/add-items-diagnostico-consulta.dto';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { Consulta } from './entities/consulta.entity';
import { ConsultaCustom } from './interfaces/consulta-paciente.interface';

type CustomEvaluacionManifestacion = {
  observacionEvaluacion?: string | null,
  idManifestacion: number,
  nombre: string,
  fuente?: string,
  estado: boolean
}

type EvaluacionesManifestacionesCategorizadas = {
  sintomas: CustomEvaluacionManifestacion[];
  emociones: CustomEvaluacionManifestacion[];
  habitos: CustomEvaluacionManifestacion[];
};

type EvaluacionConManifestacionesCategorizadas = Omit<
  Evaluacion,
  'evaluacionesManifestaciones'
> & {
  evaluacionesManifestaciones: EvaluacionesManifestacionesCategorizadas;
};

type ConsultaConManifestacionesCategorizadas = Omit<Consulta, 'evaluaciones'> & {
  evaluaciones: EvaluacionConManifestacionesCategorizadas[];
};

@Injectable()
export class ConsultasService {
  constructor(
    @InjectRepository(Consulta)
    private readonly consultaRepository: Repository<Consulta>,
    private readonly pacientesService: PacientesService,
    private readonly diagnosticosService: DiagnosticosService,
    private readonly manifestacionesService: ManifestacionesService,
    @Inject(forwardRef(() => EvaluacionesService))
    private readonly evaluacionesService: EvaluacionesService,
  ) {}

  async create(createConsultaDto: CreateConsultaDto): Promise<Consulta> {
    const paciente = await this.pacientesService.findOne(createConsultaDto.pacienteId);
    const camposRequeridos = [
      'genero',
      'telefono',
      'direccion',
      'peso',
      'altura',
      'alergias',
      'fechaNacimiento',
    ] as const;
    const camposFaltantes = camposRequeridos.filter((campo) => {
      const valor = paciente[campo];
      return valor === null || valor === undefined ||
        (typeof valor === 'string' && valor.trim() === '');
    });

    if (camposFaltantes.length > 0) {
      throw new BadRequestException(
        `Actualice los datos del paciente antes de crear la consulta: ${camposFaltantes.join(', ')}.`,
      );
    }

    const consulta = this.consultaRepository.create({
      fecha: new Date(),
      motivo: createConsultaDto.motivo,
      observacion: createConsultaDto.observacion,
      estado: createConsultaDto.estado,
      paciente,
    });
    const saved = await withDatabaseConflict(() => this.consultaRepository.save(consulta));
    return this.findOne(saved.id);
  }

  async addDiagnosticos(
    consultaId: string,
    { itemsId }: AddDiagnosticosConsultaDto,
  ): Promise<Evaluacion[]> {
    const consulta = await this.findOne(consultaId);
    const diagnosticos = await Promise.all(itemsId.map((id) => this.diagnosticosService.findOne(id)));
    return this.evaluacionesService.addDiagnosticosToConsulta(consulta, diagnosticos);
  }

  async addManifestacionesToEvaluacion(
    consultaId: string,
    diagnosticoId: string,
    dto: AddItemsDiagnosticoConsultaDto,
  ): Promise<Evaluacion> {
    const consulta = await this.findOne(consultaId);
    const diagnostico = await this.diagnosticosService.findOne(Number(diagnosticoId));
    const [sintomas, habitos, emociones] = await Promise.all([
      Promise.all((dto.sintomas ?? []).map((id) => this.manifestacionesService.findOne(String(id)))),
      Promise.all((dto.habitos ?? []).map((id) => this.manifestacionesService.findOne(String(id)))),
      Promise.all((dto.emociones ?? []).map((id) => this.manifestacionesService.findOne(String(id)))),
    ]);

    const selected = [...sintomas, ...habitos, ...emociones];
    const expectedTypes = [
      ...sintomas.map(() => TipoManifestacion.SINTOMAS),
      ...habitos.map(() => TipoManifestacion.HABITOS),
      ...emociones.map(() => TipoManifestacion.EMOCIONES),
    ];
    const invalidType = selected.find(
      (elemento, index) => elemento.tipo !== expectedTypes[index],
    );
    if (invalidType) {
      throw new BadRequestException(
        `La manifestación "${invalidType.nombre}" no corresponde al tipo enviado.`,
      );
    }
    const diagnosticoManifestaciones = selected.map((elemento) =>
      elemento.diagnosticoManifestaciones?.find(({ diagnostico: itemDiagnostico }) =>
        itemDiagnostico.id === diagnostico.id,
      ),
    );
    const invalidos = selected.filter((_, index) => !diagnosticoManifestaciones[index]);
    if (invalidos.length) {
      throw new BadRequestException(
        `Los siguientes elementos no pertenecen al diagnóstico con ID "${diagnosticoId}": ${invalidos.map(({ nombre }) => `"${nombre}"`).join(', ')}.`,
      );
    }

    return this.evaluacionesService.addManifestacionesToEvaluacion(
      consulta,
      diagnostico,
      diagnosticoManifestaciones.filter(
        (item): item is DiagnosticoManifestacion => item !== undefined,
      ),
    );
  }

  findAll(): Promise<Consulta[]> {
    return this.consultaRepository.find({
      relations: { paciente: true },
      select: {
        paciente: {
          id: true,
          nombre: true,
          genero: true,
          telefono: true,
          direccion: true,
          peso: true,
          altura: true,
          alergias: true,
          fechaNacimiento: true,
        },
      },
      order: { fecha: 'DESC', id: 'DESC' },
    });
  }

  async findOneWithRelations(id: string): Promise<ConsultaConManifestacionesCategorizadas> {
    const consulta = await this.consultaRepository.findOne({
      where: { id },
      relations: {
        paciente: true,
        evaluaciones: {
          diagnostico: true,
          evaluacionesManifestaciones: {
            diagnosticoManifestacion: {
              manifestacion: true,
            },
          },
        },
      },
      select: {
        id: true,
        fecha: true,
        motivo: true,
        observacion: true,
        estado: true,
        paciente: {
          id: true,
          nombre: true,
          genero: true,
          peso: true,
          altura: true,
          alergias: true,
          fechaNacimiento: true,
        },
        evaluaciones: {
          id: true,
          sugerencia: true,
          diagnostico: { id: true, nombre: true, slug: true },
          evaluacionesManifestaciones: {
            id: true,
            observacion: true,
            diagnosticoManifestacion: {
              id: true,
              sugerencia: true,
              manifestacion: {
                id: true,
                nombre: true,
                fuente: true,
                estado: true,
                tipo: true,
              },
            },
          },
        },
      },
      order: {
        evaluaciones: { id: 'ASC' },
      },
    });
    if (!consulta) throw new NotFoundException(`No se encontró la consulta ${id}.`);
    return {
      ...consulta,
      evaluaciones: consulta.evaluaciones.map(
        (evaluacion) => ({
          ...evaluacion,
          evaluacionesManifestaciones: this.categorizarEvaluacionesManifestaciones(
            evaluacion.evaluacionesManifestaciones,
          ),
        }),
      ),
    };
  }

  async findOneWithRelationsMinimal(id: string): Promise<ConsultaCustom> {
    const consulta = await this.consultaRepository.findOne({
      where: { id },
      relations: { 
        paciente: true, 
        evaluaciones: { 
          diagnostico: true, 
          evaluacionesManifestaciones: { 
            diagnosticoManifestacion: {
              manifestacion: true,
              diagnostico: true, 
            } 
          } 
        }, 
      }
    });
    if (!consulta) throw new NotFoundException(`No se encontró la consulta ${id}.`);
    return {
      id: consulta.id,
      fecha: consulta.fecha,
      ...(consulta.motivo?.trim() ? { motivo: consulta.motivo } : {}),
      ...(consulta.observacion?.trim() ? { observacion: consulta.observacion } : {}),
      paciente: {
        id: consulta.paciente.id,
        nombre: consulta.paciente.nombre,
        ...(consulta.paciente.genero != null
          ? { genero: consulta.paciente.genero }
          : {}),
        ...(consulta.paciente.peso != null ? { peso: consulta.paciente.peso } : {}),
        ...(consulta.paciente.altura != null ? { altura: consulta.paciente.altura } : {}),
        ...(consulta.paciente.alergias?.trim()
          ? { alergias: consulta.paciente.alergias }
          : {}),
        ...(consulta.paciente.fechaNacimiento
          ? { fechaNacimiento: consulta.paciente.fechaNacimiento }
          : {}),
      },
      ...(consulta.evaluaciones.length
        ? {
            evaluaciones: consulta.evaluaciones.map(
              ({ sugerencia, diagnostico, evaluacionesManifestaciones }) => {
                const categorias = {
                  sintomas: [] as string[],
                  habitos: [] as string[],
                  emociones: [] as string[],
                };

                for (const { diagnosticoManifestacion } of evaluacionesManifestaciones) {
                  const manifestacion = diagnosticoManifestacion.manifestacion;
                  categorias[manifestacion.tipo].push(manifestacion.nombre);
                }

                return {
                  id: diagnostico.id,
                  nombre: diagnostico.nombre,
                  slug: diagnostico.slug,
                  ...(sugerencia?.length) ? { sugerencia } : {},
                  ...(diagnostico.grupo?.trim() ? { grupo: diagnostico.grupo } : {}),
                  ...(categorias.sintomas.length ? { sintomas: categorias.sintomas } : {}),
                  ...(categorias.habitos.length ? { habitos: categorias.habitos } : {}),
                  ...(categorias.emociones.length ? { emociones: categorias.emociones } : {}),
                };
              },
            ),
          }
        : {}),
    };
  }

  async findOne(id: string): Promise<Consulta> {
    const consulta = await this.consultaRepository.findOneBy({ id });
    if (!consulta) throw new NotFoundException(`No se encontró la consulta ${id}.`);
    return consulta;
  }

  async findOneWithEvaluaciones(id: string) {
    const consulta = this.consultaRepository.findOne({
      where: { id },
      relations: { evaluaciones: {  diagnostico: true } },
      select: {
        evaluaciones: {
          id: true,
          sugerencia: true,
          diagnostico: {
            id: true,
            nombre: true,
            slug: true,
            grupo: true,
            orden: true
          }
        }
      }
    });

    return consulta;
  }

  async update(id: string, dto: UpdateConsultaDto): Promise<Consulta> {
    const consulta = await this.findOne(id);
    if (dto.fecha !== undefined) consulta.fecha = dto.fecha;
    if (dto.motivo !== undefined) consulta.motivo = dto.motivo;
    if (dto.observacion !== undefined) consulta.observacion = dto.observacion;
    if (dto.estado !== undefined) consulta.estado = dto.estado;
    if (dto.pacienteId !== undefined) {
      consulta.paciente = await this.pacientesService.findOne(dto.pacienteId);
    }

    await withDatabaseConflict(() => this.consultaRepository.save(consulta));
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const consulta = await this.findOne(id);
    await withDatabaseConflict(() => this.consultaRepository.remove(consulta));
  }

  private categorizarEvaluacionesManifestaciones(
    evaluaciones: EvaluacionManifestacion[],
  ): EvaluacionesManifestacionesCategorizadas {
    const categorias: EvaluacionesManifestacionesCategorizadas = {
      sintomas: [],
      emociones: [],
      habitos: [],
    };

    for (const evaluacion of evaluaciones) {
      const manifestacion = evaluacion.diagnosticoManifestacion.manifestacion;
      const tipo = manifestacion.tipo;
      categorias[tipo].push({
        observacionEvaluacion: evaluacion.observacion,
        idManifestacion: manifestacion.id,
        nombre: manifestacion.nombre,
        fuente: manifestacion.fuente,
        estado: manifestacion.estado
      });
    }

    return categorias;
  }

}
