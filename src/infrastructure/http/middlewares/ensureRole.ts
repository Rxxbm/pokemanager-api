import { Request, Response, NextFunction, RequestHandler } from 'express';
import { Role } from '@domain/entities/trainer.entity';
import {
  ForbiddenError,
  UnauthorizedError,
} from '@domain/errors/domain.errors';

/** Guarda de rota RBAC. Deve vir depois do ensureAuthenticated. */
export const ensureRole = (roles: Role[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Usuário não autenticado.');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(
        `Acesso restrito aos papéis: ${roles.join(', ')}.`,
      );
    }

    next();
  };
};

/**
 * Autorização em nível de objeto (OWASP API1 - BOLA): libera a rota apenas se
 * o recurso pertence ao usuário autenticado (`req.params[param] === user.id`)
 * ou se ele possui um dos papéis privilegiados informados.
 */
export const ensureOwnerOrRole = (
  param: string,
  roles: Role[],
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Usuário não autenticado.');
    }

    const isOwner = req.params[param] === req.user.id;

    if (!isOwner && !roles.includes(req.user.role)) {
      throw new ForbiddenError(
        'Você só pode alterar recursos do seu próprio treinador.',
      );
    }

    next();
  };
};
