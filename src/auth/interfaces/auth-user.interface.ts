import { Rol } from '../../common/enums/rol.enum';

/** Lo que el guard deja en req.user */
export interface AuthUser {
  id: number;
  email: string;
  rol: Rol;
  sesionId: string;
}