import { randomUUID } from 'node:crypto';
import {
  ITokenRepository,
  RefreshTokenData,
} from '@domain/repositories/token.repository';

interface StoredRefreshToken extends RefreshTokenData {
  token: string;
}

export class InMemoryTokenRepository implements ITokenRepository {
  public refreshTokens: StoredRefreshToken[] = [];
  public blacklist = new Map<string, number>();

  async createRefreshToken(
    trainerId: string,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshTokenData> {
    await this.deleteRefreshTokensByTrainerId(trainerId);

    const record = { id: randomUUID(), trainerId, token, expiresAt };
    this.refreshTokens.push(record);
    return record;
  }

  async findRefreshToken(token: string): Promise<RefreshTokenData | null> {
    return this.refreshTokens.find((item) => item.token === token) ?? null;
  }

  async deleteRefreshTokensByTrainerId(trainerId: string): Promise<void> {
    this.refreshTokens = this.refreshTokens.filter(
      (item) => item.trainerId !== trainerId,
    );
  }

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    this.blacklist.set(token, ttlInSeconds);
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    return this.blacklist.has(token);
  }
}
