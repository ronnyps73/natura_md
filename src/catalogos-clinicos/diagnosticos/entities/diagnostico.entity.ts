import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Alias } from '../../alias/entities/alias.entity';
import { DiagnosticoManifestacion } from './diagnostico-manifestacion.entity';
import { Evaluacion } from '../../../evaluaciones-clinicos/evaluaciones/entities/evaluacion.entity';
import { Producto } from '../../productos/entities/producto.entity';

@Entity('diagnosticos')
export class Diagnostico {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 180 })
  nombre: string;

  @Column({ length: 180, unique: true })
  slug: string;

  @Column({ length: 120, nullable: true })
  grupo?: string;

  @Column({ type: 'json', nullable: true })
  resueltas?: Record<string, unknown>;

  @Column({ type: 'json', nullable: true })
  medlineplus?: unknown[];

  @Column({ type: 'int', default: 0 })
  orden: number;

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => Alias, (alias) => alias.diagnostico)
  alias: Alias[];

  @OneToMany(() => DiagnosticoManifestacion, (diagnosticoManifestacion) => diagnosticoManifestacion.diagnostico)
  diagnosticoManifestaciones: DiagnosticoManifestacion[];

  @OneToMany(() => Evaluacion, (evaluacion) => evaluacion.diagnostico)
  evaluaciones: Evaluacion[];

  @OneToMany(() => Producto, (producto) => producto.diagnostico)
  productos: Producto[];
}