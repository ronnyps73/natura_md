import { Evaluacion } from 'src/evaluaciones-clinicos/evaluaciones/entities/evaluacion.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('laboratorios')
export class Laboratorio {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: string;

  @Column({ name: 'fecha_toma', type: 'timestamp' })
  fechaToma: string;

  @Column({ name: 'fecha_resultado', type: 'timestamp', nullable: true })
  fechaResultado?: string;

  @Column({ name: 'tipo_examen', type: 'varchar', length: 150 })
  tipoExamen: string;

  @Column({ name: 'laboratorio_externo', type: 'varchar', length: 150, nullable: true })
  laboratorioExterno?: string;

  @Column({ type: 'text', nullable: true })
  observacion?: string;

  @Column({ type: 'text', nullable: true })
  resultados?: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  estado?: string;

  @ManyToOne(() => Evaluacion, (evaluacion) => evaluacion.laboratorios, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'evaluacion_id' })
  evaluacion: Evaluacion;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}