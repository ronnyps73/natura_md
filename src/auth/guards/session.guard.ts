import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { EstadoUsuario } from '../../common/enums/estado-usuario.enum';
import { UsuariosService } from '../../usuarios/usuarios.service';
import { AuthUser } from '../interfaces/auth-user.interface';
import { SessionsService } from '../../sessions/sessions.service';

const TOUCH_INTERVAL_MS = 5 * 60 * 1000; // actualiza lastUsedAt como máximo cada 5 min

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usuarios: UsuariosService,
    private readonly sessions: SessionsService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest();
    const header: string | undefined = req.headers.authorization;
    const match = header?.match(/^Bearer\s+(\S+)$/i);
    if (!match) throw new UnauthorizedException();

    const sesion = await this.sessions.findActiveByToken(match[1]);
    if (!sesion) throw new UnauthorizedException();

    const usuario = await this.usuarios.findOne(sesion.usuarioId);
    if (!usuario || usuario.estado !== EstadoUsuario.ACTIVO) {
      throw new UnauthorizedException();
    }

    req.user = {
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
      sesionId: sesion.id,
    } satisfies AuthUser;

    if (Date.now() - sesion.lastUsedAt.getTime() > TOUCH_INTERVAL_MS) {
      void this.sessions.touchLastUsed(sesion.id);
    }
    return true;
  }
}