import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Diagnostico } from './diagnostico.entity';
import { Manifestacion } from '../../manifestaciones/entities/manifestacion.entity';
import { EvaluacionManifestacion } from '../../../evaluaciones-clinicos/evaluaciones-manifestaciones/entities/evaluacion-manifestacion.entity';

@Entity('diagnostico_manifestaciones')
@Unique('UQ_diagnostico_manifestacion', ['diagnostico', 'manifestacion'])
export class DiagnosticoManifestacion {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'text', nullable: true })
  sugerencia: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Diagnostico, (diagnostico) => diagnostico.diagnosticoManifestaciones, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'diagnostico_id' })
  diagnostico: Diagnostico;

  @ManyToOne(() => Manifestacion, (manifestacion) => manifestacion.diagnosticoManifestaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'manifestacion_id' })
  manifestacion: Manifestacion;

  @OneToMany(
    () => EvaluacionManifestacion,
    (evaluacionManifestacion) => evaluacionManifestacion.diagnosticoManifestacion,
  )
  evaluacionesManifestaciones: EvaluacionManifestacion[];
}
