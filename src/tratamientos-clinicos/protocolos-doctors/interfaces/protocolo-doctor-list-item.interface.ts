import { TipoManifestacion } from '../../../catalogos-clinicos/manifestaciones/entities/manifestacion.entity';

export interface ProtocoloDoctorListItem {
  id: number;
  condicion: string;
  contenido: string;
  fuente: string;
  version: string;
  activo: boolean;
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
        tipo: TipoManifestacion;
        sugerencia: string | null;
      }[];
    };
  };
}
