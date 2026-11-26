export type Grupo = string;

export interface Evaluacion {
  paciente: Paciente;
  manifestaciones: Manifestacione[];
}

export interface Manifestacione {
  id: string;
  nombre: string;
  slug: string;
  grupo?: Grupo;
  sintomas?: string[];
  habitos?: string[];
  emociones?: string[];
  sugerencia?: string;
}

export interface Paciente {
  id: number;
  nombre: string;
  genero?: string;
  peso?: number;
  altura?: number;
  imc?: number;
  alergias?: string;
  edad?: number;
}