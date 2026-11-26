import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { DiagnosticoManifestacion } from '../../diagnosticos/entities/diagnostico-manifestacion.entity';

export enum TipoManifestacion {
  SINTOMAS = 'sintomas',
  HABITOS = 'habitos',
  EMOCIONES = 'emociones',
}

@Entity('manifestaciones')
export class Manifestacion {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 255 })
  nombre: string;

  @Column({ length: 255, nullable: true })
  fuente?: string;

  @Column({ default: true })
  estado: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @Column({ type: 'enum', enum: TipoManifestacion })
  tipo: TipoManifestacion;

  @OneToMany(() => DiagnosticoManifestacion, (diagnosticoManifestacion) => diagnosticoManifestacion.manifestacion)
  diagnosticoManifestaciones: DiagnosticoManifestacion[];
}
