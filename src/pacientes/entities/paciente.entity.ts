import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Genero } from '../../common/enums/genero.enum';
import { numericTransformer } from '../../common/transformers/numeric.transformer';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Consulta } from 'src/evaluaciones-clinicos/consultas/entities/consulta.entity';

@Entity('pacientes')
export class Paciente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  nombre: string;

  @Column({ type: 'enum', enum: Genero, nullable: true })
  genero: Genero | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  direccion: string | null;

  /** Kilogramos */
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  peso: number | null;

  /** Centímetros */
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  altura: number | null;

  @Column({ type: 'text', nullable: true })
  alergias: string | null;

  @Column({ name: 'medicamentos_actuales', type: 'text', nullable: true })
  medicamentosActuales: string | null;

  @Column({ name: 'enfermedades_cronicas', type: 'text', nullable: true })
  enfermedadesCronicas: string | null;

  @Column({ name: 'historial_medico', type: 'text', nullable: true })
  historialMedico: string | null;

  @Column({ name: 'fecha_nacimiento', type: 'date', nullable: true })
  fechaNacimiento: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  /** FK 1:1 hacia usuarios (el OneToOne genera la restricción UNIQUE). */
  @Column({ name: 'usuario_id' })
  usuarioId: number;

  @OneToOne(() => Usuario, (usuario) => usuario.paciente, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Relation<Usuario>;

  @OneToMany(() => Consulta, (consulta) => consulta.paciente)
  consultas: Consulta[];
}
