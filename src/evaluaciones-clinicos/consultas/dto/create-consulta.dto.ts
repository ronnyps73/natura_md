import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateConsultaDto {
  @IsString()
  @IsOptional()
  @MaxLength(500)
  motivo?: string;

  @IsOptional()
  @IsString()
  observacion?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  estado?: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  pacienteId: number;
}
