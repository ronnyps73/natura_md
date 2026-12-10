import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { Observable, map } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<any> {

    return next.handle().pipe(
      map((data) => {
        // Evitar envolver respuestas 204
        const response = context.switchToHttp().getResponse();

        if (response.statusCode === 204) {
          return data;
        }

        // Evitar envolver respuestas que ya tienen el formato estándar
        if (
          data &&
          typeof data === 'object' &&
          typeof data.success === 'boolean' &&
          'message' in data &&
          ('data' in data || 'error' in data)
        ) {
          return data;
        }

        return {
          success: true,
          message: 'Operación realizada correctamente',
          data,
        };
      }),
    );
  }
}