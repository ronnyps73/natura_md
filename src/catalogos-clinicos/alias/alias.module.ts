import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiagnosticosModule } from '../diagnosticos/diagnosticos.module';
import { Alias } from './entities/alias.entity';
import { AliasService } from './alias.service';
import { AliasController } from './alias.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Alias]), DiagnosticosModule],
  controllers: [AliasController],
  providers: [AliasService],
  exports: [AliasService],
})
export class AliasModule {}