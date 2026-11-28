import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PrioridadTratamiento } from '../entities/tratamiento.entity';

export class CreateTratamientoDto {
  @IsString()
  @IsNotEmpty()
  notas: string;

  @IsEnum(PrioridadTratamiento)
  prioridad: PrioridadTratamiento;

  @IsOptional()
  @IsBoolean()
  estado?: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  evaluacionId: number;

  @IsOptional()
  @Type(() => Number)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  productsIds: number[];
}
