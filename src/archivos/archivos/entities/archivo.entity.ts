import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('archivos')
export class Archivo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'entidad_id', type: "varchar", length: 100 })
  entidadId: string;

  @Column({ name: 'entidad_tipo', type: "varchar", length: 100 })
  entidadTipo: string;

  @Column("text")
  nombre: string;

  @Column({ name: 'nombre_original', type: 'text' })
  nombreOriginal: string;

  @Column({ name: 'ruta_almacenamiento', type: 'text' })
  rutaAlmacenamiento: string;

  @Column({ name: 'tipo_mime', type: 'varchar', length: 100 })
  tipoMime: string;

  @Column({ type: 'varchar', length: 10 })
  extension: string;

  @Column({ name: 'tamano_bytes', type: 'bigint' })
  tamanoBytes: number;

  @Column({ name: 'es_publico', type: 'boolean', default: false })
  esPublico: boolean;
  
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}