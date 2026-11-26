import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsString,
  IsOptional,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class MensajeHistorialDto {
  // Nunca se acepta 'system' desde el cliente (evita inyección de instrucciones)
  @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant';

  @IsString()
  @MaxLength(1000)
  content: string;
}

export class ChatDto {
  /** Resumen del caso del paciente (plan, diagnósticos...). Opcional. */
  @IsOptional()
  @IsString()
  @Matches(/^[1-9]\d*$/)
  evaluacionId?: string;
  
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  message: string;

  /** Últimos mensajes de la conversación (máx. 10). La API no tiene memoria: se reenvían en cada turno. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => MensajeHistorialDto)
  history?: MensajeHistorialDto[];
}