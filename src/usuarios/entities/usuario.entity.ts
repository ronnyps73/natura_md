import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToOne,
  PrimaryGeneratedColumn,
  Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Rol } from '../../common/enums/rol.enum';
import { EstadoUsuario } from '../../common/enums/estado-usuario.enum';
import { Paciente } from '../../pacientes/entities/paciente.entity';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  nombre: string;

  @Index({ unique: true })
  @Column({ length: 180 })
  email: string;

  /** Nullable para proveedores externos (Google, etc.). Nunca se devuelve por defecto. */
  @Column({ type: 'varchar', length: 100, nullable: true, select: false })
  password: string | null;

  @Column({ name: 'foto_perfil', type: 'varchar', length: 500, nullable: true })
  fotoPerfil: string | null;

  @Column({ length: 30, default: 'local' })
  proveedor: string;

  @Column({ type: 'enum', enum: Rol, default: Rol.PACIENTE })
  rol: Rol;

  @Column({
    type: 'enum',
    enum: EstadoUsuario,
    default: EstadoUsuario.ACTIVO,
  })
  estado: EstadoUsuario;

  /** Se guarda el hash SHA-256 del token, nunca el token en claro. */
  @Column({
    name: 'reset_password_token',
    type: 'varchar',
    length: 64,
    nullable: true,
    select: false,
  })
  resetPasswordToken: string | null;

  @Column({
    name: 'reset_password_expires',
    type: 'timestamp',
    nullable: true,
    select: false,
  })
  resetPasswordExpires: Date | null;

  @Column({ name: 'ultimo_login', type: 'timestamp', nullable: true })
  ultimoLogin: Date | null;

  @Column({ name: 'acepto_terminos_en', type: 'timestamp', nullable: true })
  aceptoTerminosEn: Date | null;

  @Column({ name: 'acepto_datos_salud_en', type: 'timestamp', nullable: true })
  aceptoDatosSaludEn: Date | null;

  @Column({ name: 'version_terminos', type: 'varchar', length: 20, nullable: true })
  versionTerminos: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToOne(() => Paciente, (paciente) => paciente.usuario)
  paciente?: Relation<Paciente>;
}
