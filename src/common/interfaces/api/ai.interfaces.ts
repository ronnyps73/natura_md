import type { PlaneResponse } from './treatments.interfaces';
import type { ProductoResponse } from './catalogs.interfaces';

export interface MessageHistoryRequest {
  role: 'user' | 'assistant';
  content: string;
}

export interface DeepSeekChatRequest {
  evaluacionId?: string;
  message: string;
  history?: MessageHistoryRequest[];
}

export interface DeepSeekChatResponse {
  respuesta: string;
  fueraDeTema: boolean;
  uso: DeepSeekUsageResponse;
}

export interface DeepSeekUsageResponse {
  modelo: string;
  entrada: number;
  entradaCache: number;
  salida: number;
  total: number;
}

export interface GenerateEvaluationRequest {
  guiaClinica?: string;
}

export interface GenerateEvaluationResponse {
  estado: 'borrador_pendiente_revision';
  plan: PlaneResponse & {
    productos?: ProductoResponse[];
  };
  uso: DeepSeekUsageResponse;
}

export interface DeepSeekBalanceResponse {
  is_available?: boolean;
  balance_infos?: Record<string, unknown>[];
  [key: string]: unknown;
}
