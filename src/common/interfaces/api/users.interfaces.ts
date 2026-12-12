import type { DateTimeString, PaginationQuery } from './common.interfaces';

export type UserRole = 'admin' | 'paciente';
export type UserStatus = 'activo' | 'inactivo';
export type PatientGender =
  | 'masculino'
  | 'femenino'
  | 'otro'
  | 'no_especificado';

export interface CreateUsuarioRequest {
  nombre: string;
  email: string;
  password: string;
  fotoPerfil?: string;
  rol?: UserRole;
}

export type UpdateUsuarioRequest = Partial<CreateUsuarioRequest>;

export interface UpdatePerfilRequest {
  nombre?: string;
  fotoPerfil?: string;
}

export interface UpdateEstadoUsuarioRequest {
  estado: UserStatus;
}

export interface QueryUsuarios extends PaginationQuery {
  rol?: UserRole;
}

export interface UsuarioResponse {
  id: number;
  nombre: string;
  email: string;
  fotoPerfil: string | null;
  proveedor: string;
  rol: UserRole;
  estado: UserStatus;
  ultimoLogin: DateTimeString | null;
  aceptoTerminosEn: DateTimeString | null;
  aceptoDatosSaludEn: DateTimeString | null;
  versionTerminos: string | null;
  createdAt: DateTimeString;
  updatedAt: DateTimeString;
  paciente?: PacienteResponse;
}

export interface CreatePacienteRequest {
  nombre: string;
  genero?: PatientGender;
  telefono?: string;
  direccion?: string;
  peso?: number;
  altura?: number;
  alergias?: string;
  medicamentosActuales?: string;
  enfermedadesCronicas?: string;
  historialMedico?: string;
  fechaNacimiento?: string;
  usuarioId: number;
}

export type UpdatePacienteRequest = Partial<
  Omit<CreatePacienteRequest, 'usuarioId'>
>;

export interface QueryPacientes extends PaginationQuery {
  genero?: PatientGender;
}

export interface PacienteResponse {
  id: number;
  nombre: string;
  genero: PatientGender | null;
  telefono: string | null;
  direccion: string | null;
  peso: number | null;
  altura: number | null;
  alergias: string | null;
  medicamentosActuales: string | null;
  enfermedadesCronicas: string | null;
  historialMedico: string | null;
  fechaNacimiento: string | null;
  createdAt: DateTimeString;
  updatedAt: DateTimeString;
  usuarioId: number;
  usuario?: UsuarioResponse;
}

export interface PacienteResumenResponse {
  id: number;
  nombre: string;
  genero?: PatientGender | null;
  peso?: number | null;
  altura?: number | null;
  alergias?: string | null;
  fechaNacimiento?: string | null;
}
