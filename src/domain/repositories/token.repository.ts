export interface RefreshTokenData {
  id: string;
  trainerId: string;
  expiresAt: Date;
}

export interface ITokenRepository {
  // Refresh Tokens (stateful, persistidos)
  /** Mantém uma sessão por treinador: remove os refresh tokens anteriores. */
  createRefreshToken(
    trainerId: string,
    token: string,
    expiresAt: Date,
  ): Promise<RefreshTokenData>;
  findRefreshToken(token: string): Promise<RefreshTokenData | null>;
  deleteRefreshTokensByTrainerId(trainerId: string): Promise<void>;

  // Blacklist de Access Tokens revogados (logout)
  invalidateToken(token: string, ttlInSeconds: number): Promise<void>;
  isTokenInvalidated(token: string): Promise<boolean>;
}
