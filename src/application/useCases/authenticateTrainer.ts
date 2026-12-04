import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { ITokenRepository } from '@domain/repositories/token.repository';
import { IHashProvider } from '@domain/providers/hash.provider';
import { ITokenProvider } from '@domain/providers/token.provider';
import { UnauthorizedError } from '@domain/errors/domain.errors';
import { TrainerDTO, toTrainerDTO } from '@application/dtos/trainer.dto';

interface AuthenticateRequest {
  email: string;
  password: string;
}

export interface AuthenticateResponse {
  trainer: TrainerDTO;
  token: string;
  refreshToken: string;
}

export class AuthenticateTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
    private tokenProvider: ITokenProvider,
    private tokenRepository: ITokenRepository,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateRequest): Promise<AuthenticateResponse> {
    const trainer = await this.trainerRepository.findByEmail(email);

    // Mesma mensagem para e-mail inexistente e senha errada: não revela
    // quais e-mails estão cadastrados (evita enumeração de contas).
    if (!trainer || !trainer.hasPassword()) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const passwordMatched = await this.hashProvider.compareHash(
      password,
      trainer.password,
    );

    if (!passwordMatched) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const token = this.tokenProvider.generateAccessToken({
      sub: trainer.id,
      role: trainer.role,
    });

    const refresh = this.tokenProvider.generateRefreshToken();
    await this.tokenRepository.createRefreshToken(
      trainer.id,
      refresh.token,
      refresh.expiresAt,
    );

    return {
      trainer: toTrainerDTO(trainer),
      token,
      refreshToken: refresh.token,
    };
  }
}
