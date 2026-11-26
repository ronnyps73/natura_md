import { OmitType, PartialType } from '@nestjs/swagger';
import { CreatePacienteDto } from './create-paciente.dto';

/** El usuario dueño del paciente no se puede reasignar. */
export class UpdatePacienteDto extends PartialType(
  OmitType(CreatePacienteDto, ['usuarioId'] as const),
) {}
