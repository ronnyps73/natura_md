export interface CatalogoDiagnosticoJson {
  clave: string;
  grupo: string;
  alias: string[];
  sintomas: string[];
  habitos: string[];
  emociones: string[];
  medlineplus: any[];
}

export interface CatalogosJson {
  success?: boolean;
  data: {
    version?: string;
    fuente?: string;
    generales?: {
      sintomas?: string[];
      habitos?: string[];
      reglasHabitosPorSintoma?: { palabras: string[]; habitos: string[] }[];
    };
    diagnosticos: CatalogoDiagnosticoJson[];
  };
}

export interface ImportResultado {
  version?: string;
  elementos: { creados: number; existentes: number };
  diagnosticos: { creados: number; actualizados: number };
  alias: { creados: number };
  relaciones: { creadas: number; existentes: number };
}