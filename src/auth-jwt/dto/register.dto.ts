import { Equals, IsBoolean, IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { NormalizeEmail, Trim } from '../../common/transformers/normalize.transformer';
import { IsPasswordSegura } from '../../common/validators/is-password-segura.decorator';
import { Match } from '../../common/validators/match.validator';

export class RegisterDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre: string;

  @NormalizeEmail()
  @IsEmail()
  @MaxLength(180)
  email: string;

  @IsPasswordSegura()
  password: string;

  @Match('password')
  confirmPassword: string;

  @IsBoolean()
  @Equals(true, { message: 'Debes aceptar los términos y condiciones' })
  aceptoTerminos: boolean;

  @IsBoolean()
  @Equals(true, { message: 'Debes aceptar el tratamiento de datos de salud' })
  aceptoDatosSalud: boolean;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  versionTerminos: string;
}
