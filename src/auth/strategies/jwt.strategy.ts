import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsuariosService } from '../../usuarios/usuarios.service';
import { AuthUser, JwtPayload } from '../interfaces/auth-user.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Session } from '../entities/session.entity';
import { IsNull, Repository } from 'typeorm';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usuariosService: UsuariosService,
    @InjectRepository(Session) private readonly sessionRepository: Repository<Session>
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /** Verifica que el usuario siga existiendo y toma el rol vigente desde la BD. */
  // async validate(payload: JwtPayload): Promise<AuthUser> {
  //   const usuario = await this.usuariosService.findByEmail(payload.email).catch(() => null);
  //   if (!usuario || usuario.id !== payload.sub) {
  //     throw new UnauthorizedException('Token inválido');
  //   }
  //   return { id: usuario.id, email: usuario.email, rol: usuario.rol };
  // }

  async validate(payload: JwtPayload) {
    const sesion = await this.sessionRepository.findOne({
      where: { id: payload.sid, revokedAt: IsNull() },
      select: ['id'],
    });
    if (!sesion) throw new UnauthorizedException();

    // Actualiza lastUsedAt sin bloquear la petición
    void this.sessionRepository.update(payload.sid, { lastUsedAt: new Date() });

    return { id: payload.sub, email: payload.email, rol: payload.rol, sesionId: payload.sid };
  }
}
