import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionGuard } from './auth/guards/session.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { PacientesModule } from './pacientes/pacientes.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CatalogosClinicosModule } from './catalogos-clinicos/catalogos-clinicos.module';
import { EvaluacionesClinicosModule } from './evaluaciones-clinicos/evaluaciones-clinicos.module';
import { IaModule } from './ia/ia.module';
import { LaboratoriosModule } from './laboratorios/laboratorios/laboratorios.module';
import { ArchivosModule } from './archivos/archivos/archivos.module';
import { FilesFtpModule } from './files-ftp/files-ftp.module';
import { TratamientosClinicosModule } from './tratamientos-clinicos/tratamientos-clinicos.module';
import { AuthModule } from './auth/auth.module';
import { SessionsModule } from './sessions/sessions.module';
import { ResponseInterceptor } from './common/interceptors/response/response.interceptor';
// import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

const REQUIRED_ENV = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'];

function validateEnv(env: Record<string, unknown>) {
  const missing = REQUIRED_ENV.filter((key) => {
    const value = env[key];
    if (key === 'DB_PASSWORD') return false;
    return value === undefined || value === null || String(value).trim() === '';
  });
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}`);
  }
  if (String(env.JWT_SECRET).length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
  }
  return env;
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mariadb',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT') ?? 3306),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
        autoLoadEntities: true,
        synchronize: config.get('DB_SYNCHRONIZE') === 'true',
      }),
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
      serveStaticOptions: {
        index: false,
        dotfiles: 'deny',
      },
    }),
    UsuariosModule,
    PacientesModule,
    // AuthJwtModule,
    CatalogosClinicosModule,
    EvaluacionesClinicosModule,
    IaModule,
    LaboratoriosModule,
    ArchivosModule,
    FilesFtpModule,
    TratamientosClinicosModule,
    AuthModule,
    SessionsModule,
  ],
  providers: [
    // El orden importa: throttling → autenticación de sesión → roles
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    // { provide: APP_FILTER, useClass: HttpExceptionFilter }
  ],
})
export class AppModule {}
