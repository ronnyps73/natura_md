import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Rol } from '../../common/enums/rol.enum';

export class QueryUsuariosDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(Rol)
  rol?: Rol;
}
