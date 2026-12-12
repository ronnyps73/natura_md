import type { DateTimeString } from './common.interfaces';
import type { EvaluacionResponse } from './clinical.interfaces';

export interface CreateLaboratorioRequest {
  evaluacionId: number;
  fechaToma: DateTimeString;
  fechaResultado?: DateTimeString;
  tipoExamen: string;
  laboratorioExterno?: string;
  observacion?: string;
  resultados?: string;
  estado?: string;
}

export interface LaboratorioResponse {
  id: string;
  fechaToma: DateTimeString;
  fechaResultado?: DateTimeString | null;
  tipoExamen: string;
  laboratorioExterno?: string | null;
  observacion?: string | null;
  resultados?: string | null;
  estado?: string | null;
  evaluacion?: EvaluacionResponse;
  archivos?: ArchivoResponse[];
}

export interface CreateArchivoRequest {
  entidadId: string;
  entidadTipo: string;
  nombre: string;
  nombreOriginal: string;
  rutaAlmacenamiento: string;
  tipoMime: string;
  extension: string;
  tamanoBytes: number;
  esPublico?: boolean;
}

export type UpdateArchivoRequest = Partial<CreateArchivoRequest>;

export interface ArchivoResponse extends CreateArchivoRequest {
  id: string;
  esPublico: boolean;
  createdAt: DateTimeString;
  updatedAt: DateTimeString;
}

export interface UploadArchivoRequest {
  files: File[];
}

export interface UploadFilesFtpRequest {
  file: File;
}

export interface UploadCatalogosRequest {
  file: File;
}

export interface FtpUploadResponse {
  filename: string;
  extension: string;
  originalName: string;
  path: string;
  mimeType: string;
  size: number;
}
