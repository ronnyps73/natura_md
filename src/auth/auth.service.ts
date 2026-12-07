import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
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
import { JwtPayload } from './interfaces/auth-user.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Session } from './entities/session.entity';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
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
      return this.buildAuthResponse(usuario, await this.createSession(usuario.id, userAgent));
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
    const session = await this.createSession(usuario.id, userAgent);
    return this.buildAuthResponse(seguro as Usuario, session);
  }

  /** Rota el refresh token. Si se reutiliza uno viejo, se revoca la sesión. */
  async refresh(refreshToken: string) {
    const [sid, secret] = (refreshToken ?? '').split('.');
    if (!sid || !secret) throw new UnauthorizedException();

    const nuevoSecret = randomBytes(48).toString('base64url');

    // Comparación y rotación atómicas: solo una petición concurrente puede ganar
    const res = await this.sessionRepository.update(
      { id: sid, refreshHash: sha256(secret), revokedAt: IsNull() },
      { refreshHash: sha256(nuevoSecret) },
    );

    if (!res.affected) {
      // Token inexistente, ya rotado (posible robo) o sesión revocada
      await this.sessionRepository.update({ id: sid, revokedAt: IsNull() }, { revokedAt: new Date() });
      throw new UnauthorizedException();
    }

    const sesion = await this.sessionRepository.findOneByOrFail({ id: sid });
    const usuario = await this.usuariosService.findOne(sesion.userId, true);
    return this.buildAuthResponse(usuario, {
      sesionId: sid,
      refreshToken: `${sid}.${nuevoSecret}`,
    });
  }

  async logout(sesionId: string) {
    await this.sessionRepository.update({ id: sesionId, revokedAt: IsNull() }, { revokedAt: new Date() });
    return { message: 'Sesión cerrada' };
  }

  async logoutAll(usuarioId: number) {
    await this.sessionRepository.update({ userId: usuarioId, revokedAt: IsNull() }, { revokedAt: new Date() });
    return { message: 'Todas las sesiones cerradas' };
  }

  async listSessions(usuarioId: number, sesionActualId: string) {
    const lista = await this.sessionRepository.find({
      where: { userId: usuarioId, revokedAt: IsNull() },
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

  async changePassword(usuarioId: number, currentSessionId: string, dto: ChangePasswordDto) {
    const base = await this.usuariosService.findOne(usuarioId);
    const usuario = await this.usuariosService.findByEmailWithPassword(base.email);
    if (
      !usuario?.password ||
      !(await this.usuariosService.compare(dto.currentPassword, usuario.password))
    ) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }
    await this.usuariosService.setPassword(usuarioId, dto.newPassword);
    await this.sessionRepository.update(
      { userId: usuarioId, id: Not(currentSessionId), revokedAt: IsNull() },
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
    await this.logoutAll(usuario.id);
    return { message: 'Contraseña restablecida correctamente' };
  }

  private async createSession(usuarioId: number, userAgent?: string) {
    const secret = randomBytes(48).toString('base64url');
    const sesionCreated = this.sessionRepository.create({
      userId: usuarioId,
      userAgent: userAgent?.slice(0, 255),
      refreshHash: sha256(secret) 
    })
    const sesion = await this.sessionRepository.save(sesionCreated);
    
    return { sesionId: sesion.id, refreshToken: `${sesion.id}.${secret}` };
  }

  private buildAuthResponse(usuario: Usuario, session: { sesionId: string; refreshToken: string },) {
    const payload: JwtPayload = { sub: usuario.id, email: usuario.email, rol: usuario.rol, sid: session.sesionId };
    return {
      accessToken: this.jwtService.sign(payload),
      refreshToken: session.refreshToken,
      tokenType: 'Bearer',
      expiresIn: Number(this.config.get('JWT_EXPIRES_IN') ?? 900),
      usuario,
    };
  }
}
