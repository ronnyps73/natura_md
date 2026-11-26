import { Genero } from '../../../common/enums/genero.enum';
import { Consulta } from '../entities/consulta.entity';

interface DiagnosticoCustom {
  id: number;
  nombre: string;
  slug: string;
  grupo?: string;
  sintomas?: string[];
  habitos?: string[];
  emociones?: string[];
}

interface ManifestacionResumen {
  nombre: string;
  fuente?: string;
}

interface EvaluacionCustom {
  diagnostico: DiagnosticoCustom;
}

interface PacienteCustom {
  id: number;
  nombre: string;
  genero?: Genero;
  peso?: number;
  altura?: number;
  alergias?: string;
  fechaNacimiento?: string;
}

export interface ConsultaCustom
  extends Pick<Consulta, 'id' | 'fecha'> {
  motivo?: string;
  observacion?: string;
  evaluaciones?: DiagnosticoCustom[];
  paciente: PacienteCustom;
}
