import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { MoreThan, Repository } from 'typeorm';
import { escapeLike, paginate, Paginated } from '../common/dto/pagination-query.dto';
import { EstadoUsuario } from '../common/enums/estado-usuario.enum';
import { Rol } from '../common/enums/rol.enum';
import { SessionsService } from '../sessions/sessions.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { QueryUsuariosDto } from './dto/query-usuarios.dto';
import { UpdatePerfilDto } from './dto/update-perfil.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsuariosService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsuariosService.name);

  constructor(
    @InjectRepository(Usuario) private readonly repo: Repository<Usuario>,
    private readonly config: ConfigService,
    private readonly sessionsService: SessionsService,
  ) {}

  /** Crea el administrador inicial si ADMIN_EMAIL y ADMIN_PASSWORD están definidos. */
  async onApplicationBootstrap() {
    const email = this.config.get<string>('ADMIN_EMAIL')?.trim().toLowerCase();
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) return;
    if (await this.repo.exists({ where: { email } })) return;

    await this.repo.save(
      this.repo.create({
        nombre: 'Administrador',
        email,
        password: await this.hash(password),
        rol: Rol.ADMIN,
      }),
    );
    this.logger.log(`Administrador inicial creado: ${email}`);
  }

  hash(plain: string) {
    return bcrypt.hash(plain, BCRYPT_ROUNDS);
  }

  compare(plain: string, hash: string) {
    return bcrypt.compare(plain, hash);
  }

  async create(dto: CreateUsuarioDto): Promise<Usuario> {
    await this.assertEmailLibre(dto.email);
    const usuario = await this.repo.save(
      this.repo.create({
        ...dto,
        password: await this.hash(dto.password),
        rol: dto.rol ?? Rol.PACIENTE,
      }),
    );
    return this.findOne(usuario.id);
  }

  async findAll(query: QueryUsuariosDto): Promise<Paginated<Usuario>> {
    const { page, limit, search, rol } = query;
    const qb = this.repo.createQueryBuilder('u');

    if (search) {
      qb.andWhere('(u.nombre ILIKE :s OR u.email ILIKE :s)', {
        s: `%${escapeLike(search)}%`,
      });
    }
    if (rol) qb.andWhere('u.rol = :rol', { rol });

    const [data, total] = await qb
      .orderBy('u.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return paginate(data, total, page, limit);
  }

  async findOne(id: number, withPaciente = false): Promise<Usuario> {
    const usuario = await this.repo.findOne({
      where: { id },
      relations: withPaciente ? { paciente: true } : {},
    });
    if (!usuario) throw new NotFoundException(`Usuario ${id} no encontrado`);
    return usuario;
  }

  /** Incluye password (select:false) para validar credenciales en el login. */
  findByEmailWithPassword(email: string): Promise<Usuario | null> {
    return this.repo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.paciente', 'p')
      .addSelect('u.password')
      .where('u.email = :email', { email })
      .getOne();
  }

  findByEmail(email: string): Promise<Usuario | null> {
    return this.repo.findOne({ where: { email } });
  }

  async update(id: number, dto: UpdateUsuarioDto): Promise<Usuario> {
    const usuario = await this.findOne(id);
    if (dto.email && dto.email !== usuario.email) {
      await this.assertEmailLibre(dto.email, id);
    }
    const { password, ...rest } = dto;
    await this.repo.update(id, {
      ...rest,
      ...(password ? { password: await this.hash(password) } : {}),
    });
    return this.findOne(id);
  }

  async updatePerfil(id: number, dto: UpdatePerfilDto): Promise<Usuario> {
    await this.findOne(id);
    if (Object.keys(dto).length) await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id);
    await this.repo.update(id, { estado: EstadoUsuario.INACTIVO });
  }

  async updateEstado(id: number, estado: EstadoUsuario) {
    const usuario = await this.findOne(id);
    if (usuario.estado !== estado) {
      await this.sessionsService.logoutAll(id);
      await this.repo.update(id, { estado });
    }

    return {
      message: estado === EstadoUsuario.ACTIVO
        ? 'Cuenta activada correctamente'
        : 'Cuenta desactivada correctamente',
    };
  }

  // ---------- soporte para Auth ----------
  async touchLastLogin(id: number) {
    await this.repo.update(id, { ultimoLogin: new Date() });
  }

  async setPassword(id: number, plain: string) {
    await this.repo.update(id, {
      password: await this.hash(plain),
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });
  }

  async saveResetToken(id: number, tokenHash: string, expires: Date) {
    await this.repo.update(id, {
      resetPasswordToken: tokenHash,
      resetPasswordExpires: expires,
    });
  }

  findByValidResetToken(tokenHash: string): Promise<Usuario | null> {
    return this.repo.findOne({
      where: {
        resetPasswordToken: tokenHash,
        resetPasswordExpires: MoreThan(new Date()),
      },
    });
  }

  private async assertEmailLibre(email: string, exceptId?: number) {
    const existing = await this.repo.findOne({
      where: { email },
      select: { id: true },
    });
    if (existing && existing.id !== exceptId) {
      throw new ConflictException('El email ya está registrado');
    }
  }
}
