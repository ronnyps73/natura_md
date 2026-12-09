
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  success: false;
  message: string;
  error: {
    code: string;
    details: unknown;
  };
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : null;

    const error = this.normalizeError(exceptionResponse, status);

    // Registrar errores internos del servidor
    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${error.message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    const responseBody: ErrorResponse = {
      success: false,
      message: error.message,
      error: {
        code: error.code,
        details: error.details,
      },
    };

    response.status(status).json(responseBody);
  }

  private normalizeError(
    exceptionResponse: string | object | null,
    status: number,
  ): {
    message: string;
    code: string;
    details: unknown;
  } {
    // Excepción no controlada
    if (!exceptionResponse) {
      return {
        message: 'Error interno del servidor',
        code: 'INTERNAL_SERVER_ERROR',
        details: null,
      };
    }

    // Excepción con mensaje de texto
    if (typeof exceptionResponse === 'string') {
      return {
        message: exceptionResponse,
        code: this.getErrorCode(status),
        details: null,
      };
    }

    const exception = exceptionResponse as Record<string, unknown>;

    const rawMessage = exception.message;

    // Validaciones de class-validator
    if (Array.isArray(rawMessage)) {
      return {
        message: 'Error de validación',
        code: 'VALIDATION_ERROR',
        details: rawMessage,
      };
    }

    return {
      message:
        typeof rawMessage === 'string'
          ? rawMessage
          : 'Ha ocurrido un error',
      code:
        typeof exception.code === 'string'
          ? exception.code
          : this.getErrorCode(status),
      details: exception.details ?? null,
    };
  }

  private getErrorCode(status: number): string {
    const codes: Record<number, string> = {
      [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
      [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
      [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
      [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
      [HttpStatus.CONFLICT]: 'CONFLICT',
      [HttpStatus.UNPROCESSABLE_ENTITY]: 'UNPROCESSABLE_ENTITY',
      [HttpStatus.TOO_MANY_REQUESTS]: 'TOO_MANY_REQUESTS',
      [HttpStatus.INTERNAL_SERVER_ERROR]: 'INTERNAL_SERVER_ERROR',
    };

    return codes[status] ?? 'HTTP_ERROR';
  }
}
