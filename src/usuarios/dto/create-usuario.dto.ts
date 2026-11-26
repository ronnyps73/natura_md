import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { Rol } from '../../common/enums/rol.enum';
import { NormalizeEmail, Trim } from '../../common/transformers/normalize.transformer';
import { IsPasswordSegura } from '../../common/validators/is-password-segura.decorator';

export class CreateUsuarioDto {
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

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  fotoPerfil?: string;

  @IsOptional()
  @IsEnum(Rol)
  rol?: Rol;
}
