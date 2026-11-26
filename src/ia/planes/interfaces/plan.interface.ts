export interface Plan {
  notas: string;
  seguimiento: Seguimiento;
  recomendaciones: Recomendacione[];
}

export interface Recomendacione {
  tipo: string;
  titulo: string;
  contenido: Record<string, unknown>;
}

export interface Seguimiento {
  duracion_dias: number;
  tomas_por_dia: number;
  horarios_tomas: string[];
}
