import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { numericTransformer } from '../../../common/transformers/numeric.transformer';
import { Diagnostico } from '../../diagnosticos/entities/diagnostico.entity';

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ name: 'woo_commerce_id', type: 'bigint', unsigned: true })
  wooCommerceId: number;

  @Column({ type: 'varchar', length: 255 })
  nombre: string;

  @Column({ name: 'descripcion_corta', type: 'text' })
  descripcionCorta: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: numericTransformer })
  precio: number;

  @Column({ type: 'boolean' })
  activo: boolean;

  @Column({ type: 'text' })
  indicaciones: string;

  @ManyToOne(() => Diagnostico, (diagnostico) => diagnostico.productos, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'diagnostico_id' })
  diagnostico: Diagnostico;
}
