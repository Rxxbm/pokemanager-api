import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ITokenProvider } from '@domain/providers/token.provider';
import { ITokenRepository } from '@domain/repositories/token.repository';
import { UnauthorizedError } from '@domain/errors/domain.errors';

/** Extrai o token do cabeçalho `Authorization: Bearer <token>`. */
export const extractBearerToken = (req: Request): string | null => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');

  if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
  return token;
};

// As dependências são injetadas pela factory (src/main/factories), mantendo o
// middleware desacoplado das implementações concretas (JWT / Prisma).
export const createEnsureAuthenticated = (
  tokenProvider: ITokenProvider,
  tokenRepository: ITokenRepository,
): RequestHandler => {
  return async (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const token = extractBearerToken(req);

    if (!token) {
      throw new UnauthorizedError(
        'Token JWT não fornecido. Use o cabeçalho Authorization: Bearer <token>.',
      );
    }

    // 1. Revogação (logout): token na blacklist
    if (await tokenRepository.isTokenInvalidated(token)) {
      throw new UnauthorizedError('Sessão encerrada. Faça login novamente.');
    }

    // 2. Assinatura criptográfica e expiração
    const { sub, role } = tokenProvider.verifyAccessToken(token);

    req.user = { id: sub, role };
    next();
  };
};
