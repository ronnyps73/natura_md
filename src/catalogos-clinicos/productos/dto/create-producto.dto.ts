import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class CreateProductoDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  wooCommerceId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  diagnosticoId: number;
}
