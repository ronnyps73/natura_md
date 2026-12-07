import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Session {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'user_id' }) userId: number;
  @Column({ name: 'refresh_hash' }) refreshHash: string;
  @Column({ name: 'user_agent', nullable: true }) userAgent?: string;
  @Column({ name: 'revoked_at', type: 'timestamp', nullable: true }) revokedAt?: Date | null;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'last_used_at' }) lastUsedAt: Date; 
}