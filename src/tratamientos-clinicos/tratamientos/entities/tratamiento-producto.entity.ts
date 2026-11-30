import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { numericTransformer } from '../../../common/transformers/numeric.transformer';
import { Tratamiento } from './tratamiento.entity';

@Entity('tratamientos_productos')
export class TratamientoProducto {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ name: 'woo_commerce_id', type: 'bigint', unsigned: true })
  wooCommerceId: number;

  @Column({ type: 'varchar', length: 255 })
  nombre: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: numericTransformer })
  precio: number;
  
  @Column({ type: 'text' })
  indicaciones: string;

  @ManyToOne(() => Tratamiento, (tratamiento) => tratamiento.tratamientoProductos, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tratamiento_id' })
  tratamiento: Tratamiento;
}
