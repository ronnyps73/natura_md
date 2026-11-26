import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Column,
} from 'typeorm';
import { Evaluacion } from '../../../evaluaciones-clinicos/evaluaciones/entities/evaluacion.entity';
import { Recomendacion } from '../../recomendaciones/entities/recomendacion.entity';

@Entity('planes')
export class Plane {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'text' })
  notas: string;

  @Column({ type: 'json' })
  seguimiento: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToOne(() => Evaluacion, (evaluacion) => evaluacion.plan, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'evaluacion_id' })
  evaluacion: Evaluacion;

  @OneToMany(() => Recomendacion, (recomendacion) => recomendacion.plan)
  recomendaciones: Recomendacion[];
}
