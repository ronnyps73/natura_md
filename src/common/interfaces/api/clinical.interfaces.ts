import type { DateTimeString } from './common.interfaces';
import type {
  DiagnosticoManifestacionResponse,
  DiagnosticoResponse,
  ProductoResponse,
} from './catalogs.interfaces';
import type {
  PacienteResponse,
  PacienteResumenResponse,
  PatientGender,
} from './users.interfaces';
import type {
  PlaneResponse,
  ProtocoloDoctorResponse,
  RecommendationType,
  TratamientoResponse,
} from './treatments.interfaces';
import type { LaboratorioResponse } from './files.interfaces';

export interface CreateConsultaRequest {
  motivo?: string;
  observacion?: string;
  estado?: boolean;
  pacienteId: number;
}

export type UpdateConsultaRequest = Partial<CreateConsultaRequest> & {
  fecha?: DateTimeString;
};

export interface AddDiagnosticosConsultaRequest {
  itemsId: number[];
}

export interface AddManifestacionesConsultaRequest {
  sintomas?: number[];
  habitos?: number[];
  emociones?: number[];
}

export interface ConsultaResponse {
  id: string;
  fecha: DateTimeString;
  motivo: string | null;
  observacion?: string | null;
  estado: boolean;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  paciente?: PacienteResponse | PacienteResumenResponse;
  evaluaciones?: EvaluacionResponse[];
}

export interface ConsultaMinimalResponse {
  id: string;
  fecha: DateTimeString;
  motivo?: string;
  observacion?: string;
  paciente: PacienteResumenResponse;
  evaluaciones?: {
    id: number;
    nombre: string;
    slug: string;
    sugerencia?: string;
    grupo?: string;
    sintomas?: string[];
    habitos?: string[];
    emociones?: string[];
  }[];
}

export interface ConsultaRelationsResponse extends Omit<
  ConsultaResponse,
  'evaluaciones'
> {
  evaluaciones: {
    id: number;
    sugerencia: string | null;
    diagnostico: Pick<DiagnosticoResponse, 'id' | 'nombre' | 'slug'>;
    evaluacionesManifestaciones: {
      sintomas: EvaluacionManifestacionCategorizadaResponse[];
      emociones: EvaluacionManifestacionCategorizadaResponse[];
      habitos: EvaluacionManifestacionCategorizadaResponse[];
    };
  }[];
}

export interface EvaluacionManifestacionCategorizadaResponse {
  observacionEvaluacion?: string | null;
  idManifestacion: number;
  nombre: string;
  fuente?: string;
  estado: boolean;
}

export interface CreateEvaluacionRequest {
  consultaId: number;
  diagnosticoId: number;
  sugerencia?: string | null;
}

export interface UpdateEvaluacionRequest {
  sugerencia?: string | null;
}

export interface EvaluacionResponse {
  id: number;
  sugerencia: string | null;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  consulta?: ConsultaResponse;
  diagnostico?: DiagnosticoResponse;
  plan?: PlaneResponse;
  evaluacionesManifestaciones?: EvaluacionManifestacionResponse[];
  laboratorios?: LaboratorioResponse[];
  protocolosDoctors?: ProtocoloDoctorResponse[];
  tratamientos?: TratamientoResponse[];
}

export interface EvaluacionMinimalResponse {
  paciente: {
    id: number;
    nombre: string;
    genero?: PatientGender;
    peso?: number;
    altura?: number;
    imc?: number;
    alergias?: string;
    edad?: number;
  };
  manifestaciones: {
    id: string;
    nombre: string;
    slug: string;
    grupo?: string;
    sintomas?: string[];
    habitos?: string[];
    emociones?: string[];
    sugerencia?: string;
  }[];
}

export interface EvaluacionRelationsMinimalResponse {
  paciente: {
    id: number;
    nombre: string;
    genero: PatientGender | null;
    peso: number | null;
    altura: number | null;
    imc: number | null;
    alergias: string | null;
    edad: number | null;
  };
  diagnostico: {
    id: string;
    nombre: string;
    slug: string;
    grupo: string | null;
    sintomas: string[];
    habitos: string[];
    emociones: string[];
    sugerencia: string | null;
  }[];
  plan: {
    id: number;
    notas: string;
    seguimiento: Record<string, unknown>;
    recomendaciones: {
      id: number;
      tipo: RecommendationType;
      titulo: string;
      contenido: Record<string, unknown>;
    }[];
  } | null;
}

export interface ManifestacionDeDiagnosticoResponse {
  id: number;
  nombre: string;
  fuente: string | null;
  estado: boolean;
}

export interface EvaluacionConProductosResponse {
  id: number;
  sugerencia: string | null;
  consulta: {
    id: string;
    fecha: DateTimeString;
    motivo: string | null;
    observacion: string | null;
    estado: boolean;
  };
  diagnostico: {
    id: number;
    nombre: string;
    slug: string;
    grupo: string | null;
    resueltas: Record<string, unknown> | null;
    medlineplus: unknown[] | null;
    orden: number;
    activo: boolean;
    manifestaciones: {
      sintomas: ManifestacionDeDiagnosticoResponse[];
      habitos: ManifestacionDeDiagnosticoResponse[];
      emociones: ManifestacionDeDiagnosticoResponse[];
    };
    productos: Pick<
      ProductoResponse,
      'id' | 'wooCommerceId' | 'nombre' | 'descripcionCorta' | 'precio' | 'activo'
    >[];
  };
}

export interface EvaluacionManifestacionResponse {
  id: number;
  observacion: string | null;
  createdAt?: DateTimeString;
  updatedAt?: DateTimeString;
  diagnosticoManifestacion?: DiagnosticoManifestacionResponse;
}
