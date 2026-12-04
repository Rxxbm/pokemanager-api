import { env } from '@infrastructure/config/env';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { RefreshTokenUseCase } from '@application/useCases/refreshToken';
import { LogoutUseCase } from '@application/useCases/logout';
import { GetCurrentTrainerUseCase } from '@application/useCases/getCurrentTrainer';
import { AuthController } from '@infrastructure/http/controllers/auth.controller';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import {
  hashProvider,
  tokenProvider,
  tokenRepository,
} from './makeProviders.factory';

const trainerRepository = new PrismaTrainerRepository();

export function makeAuthController(): AuthController {
  const createTrainerUseCase = new CreateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );
  const authenticateTrainerUseCase = new AuthenticateTrainerUseCase(
    trainerRepository,
    hashProvider,
    tokenProvider,
    tokenRepository,
  );
  const refreshTokenUseCase = new RefreshTokenUseCase(
    tokenRepository,
    trainerRepository,
    tokenProvider,
  );
  const logoutUseCase = new LogoutUseCase(tokenRepository, tokenProvider);
  const getCurrentTrainerUseCase = new GetCurrentTrainerUseCase(
    trainerRepository,
  );

  return new AuthController(
    createTrainerUseCase,
    authenticateTrainerUseCase,
    refreshTokenUseCase,
    logoutUseCase,
    getCurrentTrainerUseCase,
    {
      refreshTokenExpiresInDays: env.REFRESH_TOKEN_EXPIRES_IN_DAYS,
      secureCookies: env.NODE_ENV === 'production',
    },
  );
}
