import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Genero } from '../../common/enums/genero.enum';

export class QueryPacientesDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(Genero)
  genero?: Genero;
}
