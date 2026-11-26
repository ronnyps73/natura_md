import { IsEnum, IsOptional } from 'class-validator';
import { TipoManifestacion } from '../entities/manifestacion.entity';

export class QueryManifestacionesDto {
  @IsOptional()
  @IsEnum(TipoManifestacion)
  tipo?: TipoManifestacion;
}
