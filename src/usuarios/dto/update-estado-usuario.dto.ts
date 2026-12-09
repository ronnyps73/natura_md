import { IsEnum } from 'class-validator';
import { EstadoUsuario } from '../../common/enums/estado-usuario.enum';

export class UpdateEstadoUsuarioDto {
  @IsEnum(EstadoUsuario)
  estado: EstadoUsuario;
}
