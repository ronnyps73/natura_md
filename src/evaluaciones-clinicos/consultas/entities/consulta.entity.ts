import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Evaluacion } from '../../evaluaciones/entities/evaluacion.entity';
import { Paciente } from 'src/pacientes/entities/paciente.entity';

@Entity('consultas')
export class Consulta {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: string;

  @Column({ type: 'datetime' })
  fecha: Date;

  @Column({ type: 'varchar', length: 500, nullable: true })
  motivo: string;

  @Column({ type: 'text', nullable: true })
  observacion?: string;

  @Column({ type: 'boolean', default: true })
  estado: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => Evaluacion, (evaluacion) => evaluacion.consulta)
  evaluaciones: Evaluacion[];

  @ManyToOne(() => Paciente, (paciente) => paciente.consultas, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'paciente_id' })
  paciente: Paciente;
}
