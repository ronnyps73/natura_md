import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Evaluacion } from '../../evaluaciones/entities/evaluacion.entity';
import { DiagnosticoManifestacion } from '../../../catalogos-clinicos/diagnosticos/entities/diagnostico-manifestacion.entity';

@Entity('evaluaciones_manifestaciones')
@Unique('UQ_evaluacion_manifestacion', ['evaluacion', 'diagnosticoManifestacion'])
export class EvaluacionManifestacion {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'text', nullable: true })
  observacion: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(
    () => Evaluacion,
    (evaluacion) => evaluacion.evaluacionesManifestaciones,
    { nullable: false, onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'evaluacion_id' })
  evaluacion: Evaluacion;

  @ManyToOne(
    () => DiagnosticoManifestacion,
    (diagnosticoManifestacion) => diagnosticoManifestacion.evaluacionesManifestaciones,
    {
      nullable: false,
      onDelete: 'RESTRICT',
    },
  )
  @JoinColumn({ name: 'diagnostico_manifestacion_id' })
  diagnosticoManifestacion: DiagnosticoManifestacion;
}
