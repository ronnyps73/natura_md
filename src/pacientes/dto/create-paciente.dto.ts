import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Genero } from '../../common/enums/genero.enum';
import { NormalizeEmail, Trim } from '../../common/transformers/normalize.transformer';
import { IsNotFutureDate } from '../../common/validators/is-not-future-date.validator';
import { IsTelefono } from '../../common/validators/is-telefono.validator';

export class CreatePacienteDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre: string;

  @IsOptional()
  @IsEnum(Genero)
  genero?: Genero;

  @IsOptional()
  @IsTelefono()
  telefono?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(255)
  direccion?: string;

  /** kg */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  @Max(500)
  peso?: number;

  /** cm */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(30, { message: 'La altura no debe ser menor a 30 cm.'})
  @Max(272, { message: 'La altura no debe ser mayor a 272 cm.'})
  altura?: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  alergias?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  medicamentosActuales?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  enfermedadesCronicas?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  historialMedico?: string;

  /** Formato YYYY-MM-DD */
  @IsOptional()
  @IsDateString({ strict: true })
  @IsNotFutureDate()
  fechaNacimiento?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  usuarioId: number;
}
