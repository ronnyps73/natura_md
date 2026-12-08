import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { UsuariosService } from '../../usuarios/usuarios.service';
import { Session } from '../entities/session.entity';
import { AuthUser } from '../interfaces/auth-user.interface';

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');
const TOUCH_INTERVAL_MS = 5 * 60 * 1000; // actualiza lastUsedAt como máximo cada 5 min

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usuarios: UsuariosService,
    @InjectRepository(Session) private readonly sesiones: Repository<Session>,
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

    const sesion = await this.sesiones.findOne({
      where: { tokenHash: sha256(match[1]), revokedAt: IsNull() },
    });
    if (!sesion) throw new UnauthorizedException();

    const usuario = await this.usuarios.findOne(sesion.usuarioId);
    if (!usuario) throw new UnauthorizedException();

    req.user = {
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
      sesionId: sesion.id,
    } satisfies AuthUser;

    if (Date.now() - sesion.lastUsedAt.getTime() > TOUCH_INTERVAL_MS) {
      void this.sesiones.update(sesion.id, { lastUsedAt: new Date() });
    }
    return true;
  }
}