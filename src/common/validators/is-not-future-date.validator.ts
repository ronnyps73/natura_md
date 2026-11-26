import { registerDecorator, ValidationOptions } from 'class-validator';

/** La fecha no puede ser posterior a hoy (p. ej. fecha de nacimiento). */
export function IsNotFutureDate(options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isNotFutureDate',
      target: object.constructor,
      propertyName,
      options: {
        message: `${propertyName} no puede ser una fecha futura`,
        ...options,
      },
      validator: {
        validate(value: unknown) {
          if (value === null || value === undefined) return true;
          const date = new Date(value as string);
          return !isNaN(date.getTime()) && date.getTime() <= Date.now();
        },
      },
    });
  };
}
