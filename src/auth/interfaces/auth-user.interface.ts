import { Rol } from '../../common/enums/rol.enum';

/** Usuario autenticado que se adjunta a request.user */
export interface AuthUser {
  id: number;
  email: string;
  rol: Rol;
  sessionId: string;
}

export interface JwtPayload {
  sub: number;
  email: string;
  rol: Rol;
  sid: string; // sessionId
  iat?: number;
  exp?: number;
}
