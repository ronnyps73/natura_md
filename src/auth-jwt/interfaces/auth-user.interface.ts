import { Rol } from '../../common/enums/rol.enum';

/** Usuario autenticado que se adjunta a request.user */
export interface AuthUser {
  id: number;
  email: string;
  rol: Rol;
}

export interface JwtPayload {
  sub: number;
  email: string;
  rol: Rol;
}
