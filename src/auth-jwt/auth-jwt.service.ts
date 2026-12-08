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
import { DataSource, QueryFailedError } from 'typeorm';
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

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthJwtService {
  private readonly logger = new Logger(AuthJwtService.name);

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
  ) {}

  /** Crea Usuario + Paciente (1:1) en una sola transacción. */
  async register(dto: RegisterDto) {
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
      return this.buildAuthResponse(usuario);
    } catch (error) {
      // Carrera entre dos registros simultáneos con el mismo email (unique violation)
      if (error instanceof QueryFailedError && (error as any).driverError?.code === '23505') {
        throw new ConflictException('El email ya está registrado');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuariosService.findByEmailWithPassword(dto.email);
    const valido =
      !!usuario?.password && (await this.usuariosService.compare(dto.password, usuario.password));
    if (!usuario || !valido) throw new UnauthorizedException('Credenciales inválidas');

    await this.usuariosService.touchLastLogin(usuario.id);
    const { password, ...seguro } = usuario;
    return this.buildAuthResponse(seguro as Usuario);
  }

  async changePassword(usuarioId: number, dto: ChangePasswordDto) {
    const base = await this.usuariosService.findOne(usuarioId);
    const usuario = await this.usuariosService.findByEmailWithPassword(base.email);
    if (
      !usuario?.password ||
      !(await this.usuariosService.compare(dto.currentPassword, usuario.password))
    ) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }
    await this.usuariosService.setPassword(usuarioId, dto.newPassword);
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
    return { message: 'Contraseña restablecida correctamente' };
  }

  private buildAuthResponse(usuario: Usuario) {
    const payload: JwtPayload = { sub: usuario.id, email: usuario.email, rol: usuario.rol };
    return {
      accessToken: this.jwtService.sign(payload),
      tokenType: 'Bearer',
      expiresIn: Number(this.config.get('JWT_EXPIRES_IN') ?? 3600),
      usuario,
    };
  }
}
