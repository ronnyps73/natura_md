import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { TipoRecomendacion } from '../entities/recomendacion.entity';

export class CreateRecomendacionDto {
  @IsEnum(TipoRecomendacion)
  tipo: TipoRecomendacion;

  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  titulo: string;

  @IsObject()
  contenido: Record<string, unknown>;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  planId: number;
}
