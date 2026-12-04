import { env } from '@infrastructure/config/env';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHash.provider';
import { JwtTokenProvider } from '@infrastructure/providers/jwtToken.provider';
import { FetchPokeApiGateway } from '@infrastructure/providers/fetchPokeApi.gateway';
import { PrismaTokenRepository } from '@infrastructure/database/prisma/prismaToken.repository';

// Instâncias compartilhadas pelas factories (composition root).
export const hashProvider = new BcryptHashProvider();

export const tokenProvider = new JwtTokenProvider({
  secret: env.JWT_SECRET,
  expiresIn: env.JWT_EXPIRES_IN,
  refreshTokenExpiresInDays: env.REFRESH_TOKEN_EXPIRES_IN_DAYS,
});

export const tokenRepository = new PrismaTokenRepository();

export const pokeApiGateway = new FetchPokeApiGateway(env.POKEAPI_BASE_URL);
