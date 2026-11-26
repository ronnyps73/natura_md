import { ValueTransformer } from 'typeorm';

/** Postgres devuelve DECIMAL como string; esto lo convierte a number. */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) =>
    value === null || value === undefined ? null : parseFloat(value),
};
