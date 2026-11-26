import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { IsPasswordSegura } from '../../common/validators/is-password-segura.decorator';
import { Match } from '../../common/validators/match.validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  currentPassword: string;

  @IsPasswordSegura()
  newPassword: string;

  @Match('newPassword', { message: 'La confirmación de la nueva contraseña no coincide' })
  confirmPassword: string;
}
