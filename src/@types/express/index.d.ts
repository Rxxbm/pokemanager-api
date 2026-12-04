import { Role } from '@domain/entities/trainer.entity';

// Extensão global do Request do Express: rotas protegidas pelo
// ensureAuthenticated têm acesso tipado ao treinador autenticado.
declare global {
  namespace Express {
    export interface Request {
      user?: {
        id: string;
        role: Role;
      };
    }
  }
}

export {};
