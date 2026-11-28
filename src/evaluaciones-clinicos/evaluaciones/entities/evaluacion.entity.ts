import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Consulta } from '../../consultas/entities/consulta.entity';
import { Diagnostico } from '../../../catalogos-clinicos/diagnosticos/entities/diagnostico.entity';
import { EvaluacionManifestacion } from '../../evaluaciones-manifestaciones/entities/evaluacion-manifestacion.entity';
import { Laboratorio } from 'src/laboratorios/laboratorios/entities/laboratorio.entity';
import { Plane } from '../../../ia/planes/entities/plane.entity';
import { ProtocoloDoctor } from '../../../tratamientos-clinicos/protocolos-doctors/entities/protocolo-doctor.entity';
import { Tratamiento } from '../../../tratamientos-clinicos/tratamientos/entities/tratamiento.entity';

@Entity('evaluaciones')
@Unique('UQ_evaluacion_consulta_diagnostico', ['consulta', 'diagnostico'])
export class Evaluacion {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'text', nullable: true })
  sugerencia: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Consulta, (consulta) => consulta.evaluaciones, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'consulta_id' })
  consulta: Consulta;

  @ManyToOne(() => Diagnostico, (diagnostico) => diagnostico.evaluaciones, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'diagnostico_id' })
  diagnostico: Diagnostico;

  @OneToOne(() => Plane, (plan) => plan.evaluacion)
  plan?: Plane;

  @OneToMany(() => EvaluacionManifestacion, (evaluacionManifestacion) => evaluacionManifestacion.evaluacion)
  evaluacionesManifestaciones: EvaluacionManifestacion[];

  @OneToMany(() => Laboratorio, (laboratorio) => laboratorio.evaluacion)
  laboratorios: Laboratorio[];

  @OneToMany(
    () => ProtocoloDoctor,
    (protocoloDoctor) => protocoloDoctor.evaluacion,
  )
  protocolosDoctors: ProtocoloDoctor[];

  @OneToMany(() => Tratamiento, (tratamiento) => tratamiento.evaluacion)
  tratamientos: Tratamiento[];
}
