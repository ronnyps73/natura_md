import { IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';
import { Trim } from '../../common/transformers/normalize.transformer';

/** Campos que el propio usuario puede modificar de su perfil. */
export class UpdatePerfilDto {
  @IsOptional()
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  @MaxLength(500)
  fotoPerfil?: string;
}
