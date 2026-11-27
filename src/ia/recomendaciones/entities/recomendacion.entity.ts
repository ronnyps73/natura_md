import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Plane } from '../../planes/entities/plane.entity';
export enum TipoRecomendacion {
  ALIMENTACION = 'alimentacion',
  EJERCICIO = 'ejercicio',
  REMEDIO = 'remedio',
  DESCANSO = 'descanso',
}

@Entity('recomendaciones')
export class Recomendacion {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'enum', enum: TipoRecomendacion })
  tipo: TipoRecomendacion;

  @Column({ type: 'varchar', length: 180 })
  titulo: string;

  @Column({ type: 'json' })
  contenido: Record<string, unknown>;

  @ManyToOne(() => Plane, (plan) => plan.recomendaciones, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'plan_id' })
  plan: Plane;
}
