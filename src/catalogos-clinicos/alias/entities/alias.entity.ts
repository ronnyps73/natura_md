import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Index } from 'typeorm';
import { Diagnostico } from '../../diagnosticos/entities/diagnostico.entity';

@Entity('alias')
@Index(['diagnostico', 'nombre'], { unique: true })
export class Alias {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ length: 180 })
  nombre: string;

  @ManyToOne(() => Diagnostico, (diagnostico) => diagnostico.alias, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'diagnostico_id' })
  diagnostico: Diagnostico;
}
