import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { DataSource, IsNull, Not, QueryFailedError, Repository } from 'typeorm';
import { Rol } from '../common/enums/rol.enum';
import { Paciente } from '../pacientes/entities/paciente.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Session } from './entities/session.entity';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    @InjectRepository(Session) private readonly sessionRepository: Repository<Session>,
  ) {}

  /** Crea Usuario + Paciente (1:1) en una sola transacción. */
  async register(dto: RegisterDto, userAgent?: string) {
    const passwordHash = await this.usuariosService.hash(dto.password);
    const ahora = new Date();

    try {
      const usuarioId = await this.dataSource.transaction(async (manager) => {
        if (await manager.exists(Usuario, { where: { email: dto.email } })) {
          throw new ConflictException('El email ya está registrado');
        }
        const usuario = await manager.save(
          manager.create(Usuario, {
            nombre: dto.nombre,
            email: dto.email,
            password: passwordHash,
            rol: Rol.PACIENTE,
            aceptoTerminosEn: ahora,
            aceptoDatosSaludEn: ahora,
            versionTerminos: dto.versionTerminos,
          }),
        );
        await manager.save(
          manager.create(Paciente, {
            usuarioId: usuario.id,
            nombre: dto.nombre,
            email: dto.email,
          }),
        );
        return usuario.id;
      });

      const usuario = await this.usuariosService.findOne(usuarioId, true);
      const token = await this.createSession(usuario.id, userAgent);
      return this.buildAuthResponse(usuario, token);
    } catch (error) {
      // Carrera entre dos registros simultáneos con el mismo email (unique violation)
      if (error instanceof QueryFailedError && (error as any).driverError?.code === '23505') {
        throw new ConflictException('El email ya está registrado');
      }
      throw error;
    }
  }

  async login(dto: LoginDto, userAgent?: string) {
    const usuario = await this.usuariosService.findByEmailWithPassword(dto.email);
    const valido =
      !!usuario?.password && (await this.usuariosService.compare(dto.password, usuario.password));
    if (!usuario || !valido) throw new UnauthorizedException('Credenciales inválidas');

    await this.usuariosService.touchLastLogin(usuario.id);
    const { password, ...seguro } = usuario;
    const token = await this.createSession(usuario.id, userAgent);
    return this.buildAuthResponse(seguro as Usuario, token);
  }

  /** Cierra la sesión actual. */
  async logout(sesionId: string) {
    await this.sessionRepository.update({ id: sesionId, revokedAt: IsNull() }, { revokedAt: new Date() });
    return { message: 'Sesión cerrada' };
  }

  /** Cierra todas las sessionRepository del usuario. */
  async logoutAll(usuarioId: number) {
    await this.sessionRepository.update({ usuarioId, revokedAt: IsNull() }, { revokedAt: new Date() });
    return { message: 'Todas las sessiones cerradas correctamente' };
  }

  async listSessions(usuarioId: number, sesionActualId: string) {
    const lista = await this.sessionRepository.find({
      where: { usuarioId, revokedAt: IsNull() },
      order: { lastUsedAt: 'DESC' },
    });
    return lista.map((s) => ({
      id: s.id,
      userAgent: s.userAgent,
      creada: s.createdAt,
      ultimoUso: s.lastUsedAt,
      actual: s.id === sesionActualId,
    }));
  }

  /** Cierra una sesión concreta, solo si pertenece al usuario. */
  async revokeSession(usuarioId: number, sesionId: string) {
    const res = await this.sessionRepository.update(
      { id: sesionId, usuarioId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (!res.affected) throw new NotFoundException('Sesión no encontrada');
    return { message: 'Sesión cerrada' };
  }

  async changePassword(usuarioId: number, sesionActualId: string, dto: ChangePasswordDto) {
    const base = await this.usuariosService.findOne(usuarioId);
    const usuario = await this.usuariosService.findByEmailWithPassword(base.email);
    if (
      !usuario?.password ||
      !(await this.usuariosService.compare(dto.currentPassword, usuario.password))
    ) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }
    await this.usuariosService.setPassword(usuarioId, dto.newPassword);

    // Se cierran las demás sessionRepository; la actual se mantiene
    await this.sessionRepository.update(
      { usuarioId, id: Not(sesionActualId), revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    return { message: 'Contraseña actualizada correctamente' };
  }

  /**
   * Siempre responde igual exista o no el email (evita enumeración de usuarios).
   * Aún no hay servicio de correo: en desarrollo el token se imprime en consola.
   */
  async forgotPassword(dto: ForgotPasswordDto) {
    const usuario = await this.usuariosService.findByEmail(dto.email);
    if (usuario) {
      const token = randomBytes(32).toString('hex');
      await this.usuariosService.saveResetToken(
        usuario.id,
        sha256(token),
        new Date(Date.now() + RESET_TOKEN_TTL_MS),
      );
      if (this.config.get('NODE_ENV') !== 'production') {
        this.logger.warn(`[DEV] Token de recuperación para ${usuario.email}: ${token}`);
      }
      // TODO: enviar `token` por email (p. ej. enlace /reset-password?token=...)
    }
    return { message: 'Si el email existe, recibirás instrucciones para restablecer tu contraseña' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const usuario = await this.usuariosService.findByValidResetToken(sha256(dto.token));
    if (!usuario) throw new BadRequestException('Token inválido o expirado');
    await this.usuariosService.setPassword(usuario.id, dto.password);
    // Cuenta potencialmente comprometida: se cierran todas las sessionRepository
    await this.logoutAll(usuario.id);
    return { message: 'Contraseña restablecida correctamente' };
  }

  /** Genera el token, guarda solo su hash y devuelve el token en claro (única vez). */
  private async createSession(usuarioId: number, userAgent?: string): Promise<string> {
    const token = randomBytes(48).toString('base64url');
    await this.sessionRepository.save(
      this.sessionRepository.create({
        usuarioId,
        userAgent: userAgent?.slice(0, 255) ?? null,
        tokenHash: sha256(token),
      }),
    );
    return token;
  }

  private buildAuthResponse(usuario: Usuario, token: string) {
    return {
      accessToken: token, // mantengo el nombre para no romper tu cliente actual
      tokenType: 'Bearer',
      usuario,
    };
  }
}