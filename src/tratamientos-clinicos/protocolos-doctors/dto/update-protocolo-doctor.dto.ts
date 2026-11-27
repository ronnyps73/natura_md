import { PartialType } from '@nestjs/swagger';
import { CreateProtocoloDoctorDto } from './create-protocolo-doctor.dto';

export class UpdateProtocoloDoctorDto extends PartialType(
  CreateProtocoloDoctorDto,
) {}
