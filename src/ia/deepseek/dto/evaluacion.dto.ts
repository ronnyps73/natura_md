import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class EvaluacionDto {
  /** Texto de la guía clínica a usar como referencia (opcional). */
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  guiaClinica?: string;
}