export interface EvaluacionRelacionesMinimalAll {
  paciente: {
    id: number;
    nombre: string;
    genero: string | null;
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
      tipo: string;
      titulo: string;
      contenido: Record<string, unknown>;
    }[];
  } | null;
}
