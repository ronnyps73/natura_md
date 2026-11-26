import { applyDecorators } from '@nestjs/common';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

/**
 * Mín. 8 caracteres, una minúscula, una mayúscula y un número.
 * Máx. 72 porque bcrypt ignora lo que exceda ese límite.
 */
export const IsPasswordSegura = () =>
  applyDecorators(
    IsString(),
    MinLength(8),
    MaxLength(72),
    Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/, {
      message:
        'La contraseña debe incluir al menos una minúscula, una mayúscula y un número',
    }),
  );
