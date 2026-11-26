import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DiagnosticosService } from '../diagnosticos/diagnosticos.service';
import { CreateAliasDto } from './dto/create-alias.dto';
import { UpdateAliasDto } from './dto/update-alias.dto';
import { Alias } from './entities/alias.entity';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';

@Injectable()
export class AliasService {
  constructor(
    @InjectRepository(Alias)
    private readonly aliasRepository: Repository<Alias>,
    private readonly diagnosticosService: DiagnosticosService,
  ) {}

  async create(createAliasDto: CreateAliasDto): Promise<Alias> {
    const diagnostico = await this.diagnosticosService.findOne(createAliasDto.diagnosticoId);
    await this.assertNoDuplicate(
      createAliasDto.nombre,
      diagnostico.id,
    );
    const alias = this.aliasRepository.create({
      nombre: createAliasDto.nombre,
      diagnostico,
    });
    const saved = await withDatabaseConflict(() => this.aliasRepository.save(alias));
    return this.findOne(String(saved.id));
  }

  findAll(): Promise<Alias[]> {
    return this.aliasRepository.find({
      order: { id: 'ASC' },
      relations: { diagnostico: true },
      select: { diagnostico: { nombre: true, slug: true, medlineplus: true }}
    });
  }

  async findOne(id: string): Promise<Alias> {
    const alias = await this.aliasRepository.findOne({
      where: { id: Number(id) },
      relations: { diagnostico: true },
      select: { diagnostico: { nombre: true, slug: true, medlineplus: true }}
    });
    if (!alias) {
      throw new NotFoundException(`No se encontró el alias ${id}.`);
    }
    return alias;
  }

  async update(id: string, updateAliasDto: UpdateAliasDto): Promise<Alias> {
    const alias = await this.findOne(id);
    const diagnostico = updateAliasDto.diagnosticoId !== undefined
      ? await this.diagnosticosService.findOne(updateAliasDto.diagnosticoId)
      : alias.diagnostico;
    const nombre = updateAliasDto.nombre ?? alias.nombre;
    await this.assertNoDuplicate(nombre, diagnostico.id, alias.id);

    if (updateAliasDto.nombre !== undefined) {
      alias.nombre = nombre;
    }
    alias.diagnostico = diagnostico;

    await withDatabaseConflict(() => this.aliasRepository.save(alias));
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const alias = await this.findOne(id);
    await withDatabaseConflict(() => this.aliasRepository.remove(alias));
  }

  private async assertNoDuplicate(
    nombre: string,
    diagnosticoId: number,
    exceptId?: number,
  ): Promise<void> {
    const existente = await this.aliasRepository.findOne({
      where: { nombre, diagnostico: { id: diagnosticoId } },
      select: { id: true },
    });
    if (existente && existente.id !== exceptId) {
      throw new ConflictException('Ya existe ese alias para el diagnóstico.');
    }
  }
}
