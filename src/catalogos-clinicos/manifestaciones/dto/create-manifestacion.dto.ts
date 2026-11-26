import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TipoManifestacion } from '../entities/manifestacion.entity';

export class CreateManifestacionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  fuente?: string;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;

  @IsEnum(TipoManifestacion)
  tipo: TipoManifestacion;
}
