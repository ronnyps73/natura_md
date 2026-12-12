import type { DateTimeString, PaginationQuery } from './common.interfaces';
import type { ManifestationType } from './catalogs.interfaces';
import type { EvaluacionResponse } from './clinical.interfaces';

export type TreatmentPriority = 'baja' | 'media' | 'alta';
export type RecommendationType =
  | 'alimentacion'
  | 'ejercicio'
  | 'remedio'
  | 'descanso';

export interface CreatePlanRequest {
  notas: string;
  seguimiento: Record<string, unknown>;
  evaluacionId: number;
}

export type UpdatePlanRequest = Partial<CreatePlanRequest>;

export interface PlaneResponse {
  id: number;
  notas: string;
  seguimiento: Record<string, unknown>;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  evaluacion?: EvaluacionResponse;
  recomendaciones?: RecomendacionResponse[];
}

export interface PlanMinimalResponse {
  notas: string;
  seguimiento: {
    duracion_dias: number;
    tomas_por_dia: number;
    horarios_tomas: string[];
  };
  recomendaciones: {
    tipo: RecommendationType;
    titulo: string;
    contenido: Record<string, unknown>;
  }[];
}

export interface CreateRecomendacionRequest {
  tipo: RecommendationType;
  titulo: string;
  contenido: Record<string, unknown>;
  planId: number;
}

export type UpdateRecomendacionRequest = Partial<CreateRecomendacionRequest>;

export interface RecomendacionResponse {
  id: number;
  tipo: RecommendationType;
  titulo: string;
  contenido: Record<string, unknown>;
  plan?: PlaneResponse;
}

export interface CreateTratamientoRequest {
  notas: string;
  prioridad: TreatmentPriority;
  estado?: boolean;
  evaluacionId: number;
}

export type UpdateTratamientoRequest = Partial<CreateTratamientoRequest>;

export interface CreateTratamientoProductoRequest {
  wooCommerceId: number;
  indicaciones: string;
}

export interface TratamientoProductoResponse {
  id: number;
  wooCommerceId: number;
  nombre: string;
  precio: number;
  indicaciones: string;
}

export interface TratamientoResponse {
  id: number;
  notas: string;
  prioridad: TreatmentPriority;
  estado: boolean;
  createdAt: DateTimeString;
  updatedAt: DateTimeString;
  evaluacion?: EvaluacionResponse;
  tratamientoProductos?: TratamientoProductoResponse[];
}

export interface QueryTratamientos extends PaginationQuery {
  evaluacionId?: number;
}

export interface CreateProtocoloDoctorRequest {
  condicion: string;
  contenido: string;
  fuente: string;
  version: string;
  activo?: boolean;
  evaluacionId: number;
}

export type UpdateProtocoloDoctorRequest =
  Partial<CreateProtocoloDoctorRequest>;

export interface QueryProtocolosDoctors extends PaginationQuery {
  evaluacionId?: number;
}

export interface ProtocoloDoctorResponse {
  id: number;
  condicion: string;
  contenido: string;
  fuente: string;
  version: string;
  activo: boolean;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  evaluacion?: EvaluacionResponse;
}

export interface ProtocoloDoctorListResponse
  extends Omit<ProtocoloDoctorResponse, 'evaluacion'> {
  evaluacion: {
    id: number;
    sugerencia: string | null;
    consulta: {
      id: string;
      motivo: string | null;
      observacion: string | null;
    };
    diagnostico: {
      id: number;
      nombre: string;
      slug: string;
      grupo: string | null;
      orden: number;
      manifestaciones: {
        id: number;
        nombre: string;
        fuente: string | null;
        estado: boolean;
        tipo: ManifestationType;
        sugerencia: string | null;
      }[];
    };
  };
}
