import { IsOptional, IsString } from 'class-validator';

export class UpdateEvaluacionDto {
  @IsOptional()
  @IsString()
  sugerencia?: string | null;
}
