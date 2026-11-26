import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateAliasDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  nombre: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  diagnosticoId: number;
}
