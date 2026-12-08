import { IsNotEmpty, IsString } from 'class-validator';
import { IsPasswordSegura } from '../../common/validators/is-password-segura.decorator';
import { Match } from '../../common/validators/match.validator';

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  @IsPasswordSegura()
  password: string;

  @Match('password')
  confirmPassword: string;
}
