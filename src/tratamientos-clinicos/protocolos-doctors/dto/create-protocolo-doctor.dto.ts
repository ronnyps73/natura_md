import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProtocoloDoctorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  condicion: string;

  @IsString()
  @IsNotEmpty()
  contenido: string

  @IsString()
  @IsNotEmpty()
  fuente: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  version: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  evaluacionId: number;
}
