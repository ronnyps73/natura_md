import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { IsNull, Not, Repository } from 'typeorm';
import { Session } from './entities/session.entity';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session) private readonly repository: Repository<Session>,
  ) {}

  async create(usuarioId: number, userAgent?: string): Promise<string> {
    const token = randomBytes(48).toString('base64url');
    await this.repository.save(
      this.repository.create({
        usuarioId,
        userAgent: userAgent?.slice(0, 255) ?? null,
        tokenHash: sha256(token),
      }),
    );
    return token;
  }

  findActiveByToken(token: string): Promise<Session | null> {
    return this.repository.findOne({
      where: { tokenHash: sha256(token), revokedAt: IsNull() },
    });
  }

  async touchLastUsed(sesionId: string): Promise<void> {
    await this.repository.update(sesionId, { lastUsedAt: new Date() });
  }

  async logout(sesionId: string): Promise<void> {
    await this.repository.update(
      { id: sesionId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  async logoutAll(usuarioId: number): Promise<void> {
    await this.repository.update(
      { usuarioId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  async list(usuarioId: number, sesionActualId: string) {
    const sessions = await  this.repository.find(
      { where: { usuarioId, revokedAt: IsNull() },
        order: { lastUsedAt: 'DESC' },
      }
    );
      
    return sessions.map(
      (sesion) => ({
        id: sesion.id,
        userAgent: sesion.userAgent,
        creada: sesion.createdAt,
        ultimoUso: sesion.lastUsedAt,
        actual: sesion.id === sesionActualId,
      })
    )
  }

  async revoke(usuarioId: number, sesionId: string): Promise<void> {
    const result = await this.repository.update(
      { id: sesionId, usuarioId, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (!result.affected) throw new NotFoundException('Sesión no encontrada');
  }

  async logoutOtherSessions(usuarioId: number, sesionActualId: string): Promise<void> {
    await this.repository.update(
      { usuarioId, id: Not(sesionActualId), revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }
}
