import pino from 'pino';
import { env } from '@infrastructure/config/env';

const defaultLevel = {
  production: 'info',
  development: 'debug',
  test: 'silent',
}[env.NODE_ENV];

export const logger = pino({
  level: env.LOG_LEVEL ?? defaultLevel,
  // Mascara credenciais caso algum objeto sensível seja logado (LGPD/OWASP)
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'body.password',
      'body.token',
      'body.refreshToken',
      '*.password',
    ],
    censor: '[REDACTED]',
  },
  // Em desenvolvimento formata colorido; em produção emite JSON puro (stdout)
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
});
