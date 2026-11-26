import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

function getErrorCode(error: unknown): string | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code;
  }
}

export async function withDatabaseConflict<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!(error instanceof QueryFailedError)) {
      throw error;
    }

    const code = getErrorCode(error.driverError);
    if (['ER_DUP_ENTRY', '23505'].includes(code ?? '')) {
      throw new ConflictException('Ya existe un registro con esos datos.');
    }
    if (['ER_ROW_IS_REFERENCED_2', '23503'].includes(code ?? '')) {
      throw new ConflictException('No se puede eliminar el registro porque tiene dependencias.');
    }

    throw error;
  }
}
