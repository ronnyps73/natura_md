import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateEvaluacionDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  consultaId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  diagnosticoId: number;

  @IsOptional()
  @IsString()
  sugerencia?: string | null;
}
