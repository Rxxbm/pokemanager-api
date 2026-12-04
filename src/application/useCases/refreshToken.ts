import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { ITokenRepository } from '@domain/repositories/token.repository';
import { ITokenProvider } from '@domain/providers/token.provider';
import { UnauthorizedError } from '@domain/errors/domain.errors';

interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
}

export class RefreshTokenUseCase {
  constructor(
    private tokenRepository: ITokenRepository,
    private trainerRepository: ITrainerRepository,
    private tokenProvider: ITokenProvider,
  ) {}

  async execute({
    refreshToken,
  }: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    // 1. Busca o Refresh Token persistido (já usado/rotacionado = inexistente)
    const storedToken =
      await this.tokenRepository.findRefreshToken(refreshToken);

    if (!storedToken) {
      throw new UnauthorizedError('Refresh Token inválido.');
    }

    // 2. Expirado: expurga a sessão e exige novo login
    if (new Date() > storedToken.expiresAt) {
      await this.tokenRepository.deleteRefreshTokensByTrainerId(
        storedToken.trainerId,
      );
      throw new UnauthorizedError(
        'Refresh Token expirado. Faça login novamente.',
      );
    }

    // 3. O papel é relido do banco: uma promoção/rebaixamento vale no refresh
    const trainer = await this.trainerRepository.findById(
      storedToken.trainerId,
    );

    if (!trainer) {
      throw new UnauthorizedError('Treinador não encontrado.');
    }

    // 4. Novo Access Token curto
    const token = this.tokenProvider.generateAccessToken({
      sub: trainer.id,
      role: trainer.role,
    });

    // 5. Rotação: emite um novo Refresh Token e queima o anterior
    const rotated = this.tokenProvider.generateRefreshToken();
    await this.tokenRepository.createRefreshToken(
      trainer.id,
      rotated.token,
      rotated.expiresAt,
    );

    return { token, refreshToken: rotated.token };
  }
}
