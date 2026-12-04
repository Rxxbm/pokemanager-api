import { ITokenRepository } from '@domain/repositories/token.repository';
import { ITokenProvider } from '@domain/providers/token.provider';

interface LogoutRequest {
  trainerId: string;
  accessToken: string;
}

export class LogoutUseCase {
  constructor(
    private tokenRepository: ITokenRepository,
    private tokenProvider: ITokenProvider,
  ) {}

  async execute({ trainerId, accessToken }: LogoutRequest): Promise<void> {
    const { exp } = this.tokenProvider.verifyAccessToken(accessToken);

    // O token fica na blacklist só pelo tempo que ainda teria de vida
    const ttlInSeconds = Math.max(exp - Math.floor(Date.now() / 1000), 1);
    await this.tokenRepository.invalidateToken(accessToken, ttlInSeconds);

    // Encerra também a sessão longa (refresh tokens do treinador)
    await this.tokenRepository.deleteRefreshTokensByTrainerId(trainerId);
  }
}
