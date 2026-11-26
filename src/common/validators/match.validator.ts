import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

/** El valor debe ser igual al de otra propiedad (confirmación de contraseña). */
export function Match(property: string, options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'match',
      target: object.constructor,
      propertyName,
      constraints: [property],
      options: { message: `${propertyName} no coincide con ${property}`, ...options },
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const [related] = args.constraints;
          return value === (args.object as Record<string, unknown>)[related];
        },
      },
    });
  };
}
