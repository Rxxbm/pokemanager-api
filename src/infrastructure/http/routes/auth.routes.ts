import { Router } from 'express';
import { makeAuthController } from '@main/factories/makeAuthController.factory';
import { ensureAuthenticated } from '@main/factories/makeEnsureAuthenticated.factory';
import { validateRequest } from '../middlewares/validateRequest';
import { authRateLimiter } from '../middlewares/rateLimiter';
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from '../schemas/auth.schemas';

const authRoutes = Router();
const authController = makeAuthController();

authRoutes.post(
  '/register',
  validateRequest({ body: registerSchema }),
  (req, res) => authController.register(req, res),
);

// Rate limit estrito (anti força bruta) antes de qualquer validação
authRoutes.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginSchema }),
  (req, res) => authController.login(req, res),
);
authRoutes.post(
  '/refresh-token',
  authRateLimiter,
  validateRequest({ body: refreshTokenSchema }),
  (req, res) => authController.refreshToken(req, res),
);

authRoutes.post('/logout', ensureAuthenticated, (req, res) =>
  authController.logout(req, res),
);
authRoutes.get('/me', ensureAuthenticated, (req, res) =>
  authController.me(req, res),
);

export { authRoutes };
