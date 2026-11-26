import { Injectable } from '@nestjs/common';

export interface RegistroEvaluacion {
  usuarioId: string; // dueño de la evaluación (del JWT)
  contexto: string; // contexto compacto: datos de la evaluación + plan generado
  expiraEn: number; // timestamp ms
}

/** Contrato de almacenamiento token → contexto. Cámbiala por una implementación en base de datos o Redis. */
export abstract class EvaluacionTokenStore {
  abstract guardar(token: string, registro: RegistroEvaluacion): Promise<void>;
  abstract obtener(token: string): Promise<RegistroEvaluacion | null>;
}

/**
 * Implementación EN MEMORIA: sirve para probar en Postman.
 * NO usar en producción: se pierde al reiniciar y no funciona con varias instancias.
 */
@Injectable()
export class MemoriaEvaluacionTokenStore extends EvaluacionTokenStore {
  private readonly datos = new Map<string, RegistroEvaluacion>();

  async guardar(token: string, registro: RegistroEvaluacion): Promise<void> {
    this.datos.set(token, registro);
  }

  async obtener(token: string): Promise<RegistroEvaluacion | null> {
    const r = this.datos.get(token);
    if (!r) return null;
    if (r.expiraEn < Date.now()) {
      this.datos.delete(token);
      return null;
    }
    return r;
  }
}