import { Module } from '@nestjs/common';
import { ProtocolosDoctorsModule } from './protocolos-doctors/protocolos-doctors.module';

@Module({
  imports: [ProtocolosDoctorsModule],
  exports: [ProtocolosDoctorsModule],
})
export class TratamientosClinicosModule {}
