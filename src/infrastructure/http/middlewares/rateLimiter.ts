import rateLimit from 'express-rate-limit';
import { env } from '@infrastructure/config/env';

const tooManyRequests = (message: string) => ({
  status: 'error',
  statusCode: 429,
  message,
});

// Limitador global da API (OWASP API4:2023 - Unrestricted Resource Consumption)
export const apiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  limit: env.RATE_LIMIT_MAX,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests(
    `Muitas requisições originadas deste IP. Tente novamente em ${env.RATE_LIMIT_WINDOW_MINUTES} minutos.`,
  ),
});

// Limitador estrito para rotas sensíveis (login e renovação de token): força
// bruta. Só tentativas que falham (status >= 400) consomem a cota.
export const authRateLimiter = rateLimit({
  windowMs: env.AUTH_RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT_MAX,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooManyRequests(
    `Muitas tentativas de autenticação. Tente novamente em ${env.AUTH_RATE_LIMIT_WINDOW_MINUTES} minutos.`,
  ),
});
