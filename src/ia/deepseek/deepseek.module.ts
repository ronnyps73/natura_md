import { Module } from '@nestjs/common';
import { DeepseekService } from './deepseek.service';
import { DeepseekController } from './deepseek.controller';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EvaluacionTokenStore, MemoriaEvaluacionTokenStore } from './evaluacion-token.store';
import { PlanesModule } from '../planes/planes.module';
import { RecomendacionesModule } from '../recomendaciones/recomendaciones.module';
import { EvaluacionesModule } from 'src/evaluaciones-clinicos/evaluaciones/evaluaciones.module';

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        baseURL: config.getOrThrow<string>('DEEPSEEK_API_URL', 'https://api.deepseek.com'),
        timeout: Number(config.get('DEEPSEEK_TIMEOUT_MS', 60000)),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.getOrThrow<string>('DEEPSEEK_API_KEY')}`,
        },
      }),
    }),
    EvaluacionesModule,
    PlanesModule,
    RecomendacionesModule,
  ],
  controllers: [DeepseekController],
  providers: [
    DeepseekService,
    {
      provide: EvaluacionTokenStore, useClass: MemoriaEvaluacionTokenStore
    }
  ],
  exports: [DeepseekService]
})
export class DeepseekModule {}
