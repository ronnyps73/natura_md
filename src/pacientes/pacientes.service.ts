import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { escapeLike, paginate, Paginated } from '../common/dto/pagination-query.dto';
import { UsuariosService } from '../usuarios/usuarios.service';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { QueryPacientesDto } from './dto/query-pacientes.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';
import { Paciente } from './entities/paciente.entity';

@Injectable()
export class PacientesService {
  constructor(
    @InjectRepository(Paciente) private readonly repo: Repository<Paciente>,
    private readonly usuariosService: UsuariosService,
  ) {}

  async create(dto: CreatePacienteDto): Promise<Paciente> {
    await this.usuariosService.findOne(dto.usuarioId); // 404 si no existe
    if (await this.repo.exists({ where: { usuarioId: dto.usuarioId } })) {
      throw new ConflictException('El usuario ya tiene un paciente asociado');
    }
    const paciente = await this.repo.save(this.repo.create(dto));
    return this.findOne(paciente.id);
  }

  async findAll(query: QueryPacientesDto): Promise<Paginated<Paciente>> {
    const { page, limit, search, genero } = query;
    const qb = this.repo.createQueryBuilder('p').leftJoinAndSelect('p.usuario', 'u');

    if (search) {
      qb.andWhere(
        '(p.nombre ILIKE :s OR p.email ILIKE :s OR p.telefono ILIKE :s)',
        { s: `%${escapeLike(search)}%` },
      );
    }
    if (genero) qb.andWhere('p.genero = :genero', { genero });

    const [data, total] = await qb
      .select([
        'p.id', 'p.nombre', 'p.genero', 'p.telefono', 'p.direccion',
        'p.peso', 'p.altura', 'p.alergias', 'p.fechaNacimiento', 'p.createdAt', 'p.updatedAt',
        
        'u.id', 'u.nombre', 'u.email', 'u.fotoPerfil', 'u.proveedor',
      ])
      .orderBy('p.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return paginate(data, total, page, limit);
  }

  async findOne(id: number): Promise<Paciente> {
    const paciente = await this.repo.findOne({
      where: { id },
      relations: { usuario: true },
      select: {
        id: true, nombre: true, genero: true, telefono: true, direccion: true, peso: true, altura: true, alergias: true, fechaNacimiento: true, createdAt: true, updatedAt: true,
        usuario: {
          id: true, nombre: true, email: true, fotoPerfil: true, proveedor: true
        }
      }
    });
    if (!paciente) throw new NotFoundException(`Paciente ${id} no encontrado`);
    return paciente;
  }

  async findByUsuario(usuarioId: number): Promise<Paciente> {
    const paciente = await this.repo.findOne({
      where: { usuarioId },
      relations: { usuario: true },
      select: {
        id: true, 
        nombre: true, 
        genero: true, 
        telefono: true, 
        direccion: true, 
        peso: true, 
        altura: true, 
        alergias: true, 
        medicamentosActuales: true,
        enfermedadesCronicas: true, 
        historialMedico: true,
        fechaNacimiento: true,
        usuario: {
          id: true, 
          nombre: true, email: true, fotoPerfil: true, proveedor: true
        }
      }
    });
    if (!paciente) {
      throw new NotFoundException('No existe un perfil de paciente para este usuario');
    }
    return paciente;
  }

  async update(id: number, dto: UpdatePacienteDto): Promise<Paciente> {
    await this.findOne(id);
    if (Object.keys(dto).length) await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async updateByUsuario(usuarioId: number, dto: UpdatePacienteDto): Promise<Paciente> {
    const paciente = await this.findByUsuario(usuarioId);
    return this.update(paciente.id, dto);
  }

  async remove(id: number): Promise<void> {
    const paciente = await this.findOne(id);
    await this.repo.remove(paciente);
  }
}
