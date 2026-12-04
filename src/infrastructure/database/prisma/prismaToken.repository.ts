import { createHash } from 'node:crypto';
import {
  ITokenRepository,
  RefreshTokenData,
} from '@domain/repositories/token.repository';
import { prisma } from './client';

// O Refresh Token é guardado como hash SHA-256: um vazamento do banco não
// entrega sessões válidas (mesma lógica de não guardar senhas em texto puro).
const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');

export class PrismaTokenRepository implements ITokenRepository {
  // Blacklist efêmera de Access Tokens revogados (memória do processo).
  // Em produção com várias instâncias, troque por Redis com TTL.
  private static blacklist = new Map<string, NodeJS.Timeout>();

  async createRefreshToken(
    trainerId: string,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshTokenData> {
    // Uma sessão por treinador: remove (queima) os refresh tokens anteriores
    const [, created] = await prisma.$transaction([
      prisma.refreshToken.deleteMany({ where: { trainerId } }),
      prisma.refreshToken.create({
        data: { trainerId, tokenHash: hashToken(token), expiresAt },
      }),
    ]);

    return {
      id: created.id,
      trainerId: created.trainerId,
      expiresAt: created.expiresAt,
    };
  }

  async findRefreshToken(token: string): Promise<RefreshTokenData | null> {
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });

    if (!stored) return null;

    return {
      id: stored.id,
      trainerId: stored.trainerId,
      expiresAt: stored.expiresAt,
    };
  }

  async deleteRefreshTokensByTrainerId(trainerId: string): Promise<void> {
    await prisma.refreshToken.deleteMany({ where: { trainerId } });
  }

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    const key = hashToken(token);
    const blacklist = PrismaTokenRepository.blacklist;

    clearTimeout(blacklist.get(key));

    // Remove da memória quando o JWT expiraria naturalmente. O unref() não
    // segura o processo vivo (graceful shutdown e Jest sem open handles).
    const timer = setTimeout(() => blacklist.delete(key), ttlInSeconds * 1000);
    timer.unref();

    blacklist.set(key, timer);
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    return PrismaTokenRepository.blacklist.has(hashToken(token));
  }
}
