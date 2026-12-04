import { createEnsureAuthenticated } from '@infrastructure/http/middlewares/ensureAuthenticated';
import { tokenProvider, tokenRepository } from './makeProviders.factory';

// Middleware de autenticação já com o JWT e a blacklist injetados
export const ensureAuthenticated = createEnsureAuthenticated(
  tokenProvider,
  tokenRepository,
);
