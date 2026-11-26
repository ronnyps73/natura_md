import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { ManifestacionesService } from '../manifestaciones/manifestaciones.service';
import { AsignarManifestacionesDto } from './dto/asignar-manifestaciones.dto';
import { CreateDiagnosticoDto } from './dto/create-diagnostico.dto';
import { UpdateDiagnosticoDto } from './dto/update-diagnostico.dto';
import { DiagnosticoManifestacion } from './entities/diagnostico-manifestacion.entity';
import { Diagnostico } from './entities/diagnostico.entity';
import {
  Manifestacion,
  TipoManifestacion,
} from '../manifestaciones/entities/manifestacion.entity';

type DiagnosticoConAliasLimpio = Omit<
  Diagnostico,
  'alias' | 'diagnosticoManifestaciones' | 'evaluaciones'
> & {
  alias: string[];
  sintomas: Omit<Manifestacion, 'tipo'>[];
  habitos: Omit<Manifestacion, 'tipo'>[];
  emociones: Omit<Manifestacion, 'tipo'>[];
};

@Injectable()
export class DiagnosticosService {
  constructor(
    @InjectRepository(Diagnostico)
    private readonly diagnosticoRepository: Repository<Diagnostico>,
    @InjectRepository(DiagnosticoManifestacion)
    private readonly diagnosticoManifestacionRepository: Repository<DiagnosticoManifestacion>,
    private readonly manifestacionesService: ManifestacionesService,
  ) {}

  async create(createDiagnosticoDto: CreateDiagnosticoDto): Promise<Diagnostico> {
    const existingDiagnostico = await this.findBySlug(createDiagnosticoDto.slug);
    if(existingDiagnostico) throw new BadRequestException(`Ya existe un diagnóstico con el slug ${createDiagnosticoDto.slug}.`);
    const diagnostico = this.diagnosticoRepository.create(createDiagnosticoDto);
    return withDatabaseConflict(() => this.diagnosticoRepository.save(diagnostico));
  }

  findAll(): Promise<Diagnostico[]> {
    return this.diagnosticoRepository.find({
      order: {
        orden: 'ASC',
        id: 'ASC',
        alias: { id: 'ASC' },
        diagnosticoManifestaciones: { id: 'ASC' },
      },
      relations: {
        alias: true,
        diagnosticoManifestaciones: { manifestacion: true },
      },
    });
  }

  async findAllWithRelationsCleaned(): Promise<DiagnosticoConAliasLimpio[]> {
    const diagnosticos = await this.diagnosticoRepository.find({
      order: {
        createdAt: 'ASC',
        orden: 'ASC',
        alias: { id: 'ASC' },
        diagnosticoManifestaciones: { id: 'ASC' },
      },
      relations: {
        alias: true,
        diagnosticoManifestaciones: { manifestacion: true },
      },
      select: {
        id: true,
        nombre: true,
        slug: true,
        grupo: true,
        resueltas: true,
        medlineplus: true,
        orden: true,
        activo: true,
        createdAt: true,
        updatedAt: true,
        alias: { nombre: true },
        diagnosticoManifestaciones: {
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
    });

    return diagnosticos.map((diagnostico) => this.limpiarRelaciones(diagnostico));
  }

  async findOne(id: number): Promise<Diagnostico> {
    const diagnostico = await this.getByTerm(String(id));
    if (!diagnostico) throw new NotFoundException(`No se encontró el diagnóstico ${id}.`);
    return diagnostico;
  }

  async findOneWithRelations(term: string): Promise<DiagnosticoConAliasLimpio> {
    const diagnostico = await this.getByTermWithRelationsOrFail(term);
    if (!diagnostico) throw new NotFoundException(`No se encontró el diagnóstico ${term}.`);
    return this.limpiarRelaciones(diagnostico);
  }

  private limpiarRelaciones(diagnostico: Diagnostico): DiagnosticoConAliasLimpio {
    const { alias, diagnosticoManifestaciones, ...datosDiagnostico } = diagnostico;
    const resultado: DiagnosticoConAliasLimpio = {
      ...datosDiagnostico,
      alias: alias.map(({ nombre }) => nombre),
      sintomas: [],
      habitos: [],
      emociones: [],
    };

    for (const { manifestacion } of diagnosticoManifestaciones) {
      const { tipo, ...elemento } = manifestacion;
      if (tipo === TipoManifestacion.SINTOMAS) {
        resultado.sintomas.push(elemento);
      } else if (tipo === TipoManifestacion.HABITOS) {
        resultado.habitos.push(elemento);
      } else if (tipo === TipoManifestacion.EMOCIONES) {
        resultado.emociones.push(elemento);
      }
    }

    return resultado;
  }

  private async getByTermWithRelationsOrFail(term: string): Promise<Diagnostico | null> {
    const isId = /^[1-9]\d*$/.test(term);
    const query = this.diagnosticoRepository
      .createQueryBuilder('d')
      .leftJoinAndSelect('d.alias', 'alias')
      .leftJoinAndSelect('d.diagnosticoManifestaciones', 'dm')
      .leftJoinAndSelect('dm.manifestacion', 'm')
      .select([
        'd.id',
        'd.nombre',
        'd.slug',
        'd.grupo',
        'd.medlineplus',
        'd.orden',
        'alias.id',
        'alias.nombre',
        'dm.id',
        'dm.sugerencia',
        'm.id',
        'm.nombre',
        'm.fuente',
        'm.estado',
        'm.tipo',
      ]);

    return isId
      ? query.where('d.id = :id', { id: Number(term) }).getOne()
      : query.where('BINARY d.slug = BINARY :term', { term }).getOne();
  }

  private async getByTerm(term: string): Promise<Diagnostico | null> {
    const isId = /^[1-9]\d*$/.test(term);
    const query = this.diagnosticoRepository.createQueryBuilder('d');
    const diagnostico = await (isId
      ? query.where('d.id = :id', { id: Number(term) }).getOne()
      : query.where('BINARY d.slug = BINARY :term', { term }).getOne());
    return diagnostico;
  }

  private findBySlug(slug: string): Promise<Diagnostico | null> {
    return this.diagnosticoRepository.findOne({
      where: { slug },
      select: { id: true },
    });
  }

  async asignarManifestaciones(
    diagnosticoId: number,
    { itemsId }: AsignarManifestacionesDto,
  ): Promise<DiagnosticoManifestacion[]> {
    const diagnostico = await this.findOne(diagnosticoId);
    const manifestaciones = await Promise.all(
      itemsId.map((id) => this.manifestacionesService.findOne(String(id))),
    );
    const relacionesExistentes = await this.diagnosticoManifestacionRepository.find({
      where: {
        diagnostico: { id: diagnostico.id },
        manifestacion: { id: In(itemsId) },
      },
      relations: { manifestacion: true },
    });
    const idsAsignados = new Set(
      relacionesExistentes.map(({ manifestacion }) => manifestacion.id),
    );
    const nuevasRelaciones = manifestaciones
      .filter(({ id }) => !idsAsignados.has(id))
      .map((manifestacion) =>
        this.diagnosticoManifestacionRepository.create({ diagnostico, manifestacion }),
      );

    if (nuevasRelaciones.length) {
      await withDatabaseConflict(() =>
        this.diagnosticoManifestacionRepository.save(nuevasRelaciones),
      );
    }

    return this.diagnosticoManifestacionRepository.find({
      where: {
        diagnostico: { id: diagnostico.id },
        manifestacion: { id: In(itemsId) },
      },
      relations: { manifestacion: true },
      order: { id: 'ASC' },
    });
  }

  async update(
    id: number,
    updateDiagnosticoDto: UpdateDiagnosticoDto,
  ): Promise<Diagnostico> {
    const diagnostico = await this.findOne(id);
    if (updateDiagnosticoDto.slug !== undefined) {
      const diagnosticoWithSlug = await this.findBySlug(updateDiagnosticoDto.slug);
      if (diagnosticoWithSlug && diagnosticoWithSlug.id !== diagnostico.id) {
        throw new BadRequestException(
          `Ya existe un diagnóstico con slug ${updateDiagnosticoDto.slug}.`,
        );
      }
    }
    
    this.diagnosticoRepository.merge(diagnostico, updateDiagnosticoDto);
    return withDatabaseConflict(() => this.diagnosticoRepository.save(diagnostico));
  }

  async remove(id: number): Promise<void> {
    const diagnostico = await this.findOne(id);
    await withDatabaseConflict(() => this.diagnosticoRepository.remove(diagnostico));
  }
}
