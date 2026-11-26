import { PartialType } from '@nestjs/swagger';
import { CreateManifestacionDto } from './create-manifestacion.dto';

export class UpdateManifestacionDto extends PartialType(CreateManifestacionDto) {}
