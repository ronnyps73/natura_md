import { Module } from '@nestjs/common';
import { ProtocolosDoctorsModule } from './protocolos-doctors/protocolos-doctors.module';
import { TratamientosModule } from './tratamientos/tratamientos.module';

@Module({
  imports: [ProtocolosDoctorsModule, TratamientosModule],
  exports: [ProtocolosDoctorsModule, TratamientosModule],
})
export class TratamientosClinicosModule {}
