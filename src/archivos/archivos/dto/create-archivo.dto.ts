import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateArchivoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  entidadId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  entidadTipo: string;

  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsNotEmpty()
  nombreOriginal: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  rutaAlmacenamiento: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  tipoMime: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  extension: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  tamanoBytes: number;

  @IsOptional()
  @IsBoolean()
  esPublico?: boolean;
}
