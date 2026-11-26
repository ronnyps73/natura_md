import {
  IsBoolean,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Matches,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateDiagnosticoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'El slug solo puede contener letras minúsculas, números y guiones entre palabras.',
  })
  slug: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  grupo?: string;

  @IsOptional()
  @IsObject()
  resueltas?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  medlineplus?: unknown[];

  @ValidateIf((_object, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  orden?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  activo?: boolean;
}