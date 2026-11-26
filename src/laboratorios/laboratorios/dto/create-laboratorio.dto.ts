import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateLaboratorioDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  evaluacionId: number;

  @IsDateString()
  fechaToma: string;

  @IsOptional()
  @IsDateString()
  fechaResultado?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  tipoExamen: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  laboratorioExterno?: string;

  @IsOptional()
  @IsString()
  observacion?: string;

  @IsOptional()
  @IsString()
  resultados?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  estado?: string;
}