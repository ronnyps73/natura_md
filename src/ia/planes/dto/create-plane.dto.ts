import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsObject,
  IsString,
  Min,
} from 'class-validator';

export class CreatePlaneDto {
  @IsString()
  @IsNotEmpty()
  notas: string;

  @IsObject()
  seguimiento: Record<string, unknown>;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  evaluacionId: number;
}
