import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, ValidateIf } from 'class-validator';
import { CreateConsultaDto } from './create-consulta.dto';

export class UpdateConsultaDto extends PartialType(CreateConsultaDto) {
  @Type(() => Date)
  @ValidateIf((_object, value) => value !== undefined)
  @IsDate()
  fecha?: Date;
}
