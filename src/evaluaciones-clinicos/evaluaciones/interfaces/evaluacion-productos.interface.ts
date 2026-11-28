export interface ManifestacionDeDiagnostico {
  id: number;
  nombre: string;
  fuente: string | null;
  estado: boolean;
}

export interface EvaluacionConProductos {
  id: number;
  sugerencia: string | null;
  consulta: {
    id: string;
    fecha: Date;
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
      sintomas: ManifestacionDeDiagnostico[];
      habitos: ManifestacionDeDiagnostico[];
      emociones: ManifestacionDeDiagnostico[];
    };
    productos: {
      id: number;
      wooCommerceId: number;
      nombre: string;
      descripcionCorta: string;
      precio: number;
      activo: boolean;
    }[];
  };
}
