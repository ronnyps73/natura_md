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
import { Evaluacion } from '../../../evaluaciones-clinicos/evaluaciones/entities/evaluacion.entity';
import { TratamientoProducto } from './tratamiento-producto.entity';

export enum PrioridadTratamiento {
  BAJA = 'baja',
  MEDIA = 'media',
  ALTA = 'alta',
}

@Entity('tratamientos')
export class Tratamiento {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ type: 'text' })
  notas: string;

  @Column({ type: 'enum', enum: PrioridadTratamiento })
  prioridad: PrioridadTratamiento;

  @Column({ type: 'boolean', default: true })
  estado: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => Evaluacion, (evaluacion) => evaluacion.tratamientos, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'evaluacion_id' })
  evaluacion: Evaluacion;

  @OneToMany(() => TratamientoProducto, (tratamientoProducto) => tratamientoProducto.tratamiento)
  tratamientoProductos: TratamientoProducto[];
}
