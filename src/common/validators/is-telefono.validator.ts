import { registerDecorator, ValidationOptions } from 'class-validator';

const TELEFONO_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

/** Teléfono con dígitos, espacios, guiones, paréntesis y "+" opcional. */
export function IsTelefono(options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isTelefono',
      target: object.constructor,
      propertyName,
      options: { message: `${propertyName} no es un teléfono válido`, ...options },
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' && TELEFONO_REGEX.test(value),
      },
    });
  };
}
