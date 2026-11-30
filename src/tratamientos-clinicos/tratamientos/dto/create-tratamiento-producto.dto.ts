import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';

export class CreateTratamientoProductoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  wooCommerceId: number;

  @IsString()
  @IsNotEmpty()
  indicaciones: string;
}