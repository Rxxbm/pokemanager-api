import dotenv from 'dotenv';
import { z } from 'zod';

// Carrega o .env local (no Docker/Render as variáveis já vêm do ambiente).
// Não sobrescreve variáveis já definidas (ex: .env.test via dotenv-cli).
dotenv.config({ quiet: true });

// Formatos aceitos pelo jsonwebtoken/ms: "900", "15m", "1h", "7d"...
const DURATION_REGEX = /^\d+(ms|s|m|h|d|w|y)?$/;

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z
    .string({ required_error: 'DATABASE_URL é obrigatória' })
    .url('DATABASE_URL deve ser uma URL válida de conexão'),

  // Segurança e JWT
  JWT_SECRET: z
    .string({ required_error: 'JWT_SECRET é obrigatória' })
    .min(32, 'JWT_SECRET deve ter no mínimo 32 caracteres'),
  JWT_EXPIRES_IN: z
    .string()
    .regex(DURATION_REGEX, 'JWT_EXPIRES_IN deve ser uma duração (ex: 15m)')
    .default('15m'),
  REFRESH_TOKEN_EXPIRES_IN_DAYS: z.coerce.number().int().positive().default(7),

  // Hardening de borda
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().positive().default(15),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  AUTH_RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().positive().default(5),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
  // Nº de proxies confiáveis à frente da API (1 no Render). 0 = nenhum.
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  // Integrações
  POKEAPI_BASE_URL: z.string().url().default('https://pokeapi.co/api/v2'),

  // Observabilidade
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Fail-Fast: aborta o boot antes de abrir a porta HTTP
  console.error('❌ Variáveis de ambiente inválidas ou ausentes:');
  console.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

export const env = Object.freeze(parsed.data);

/** Origens liberadas no CORS (FRONTEND_URL aceita lista separada por vírgula). */
export const allowedOrigins = env.FRONTEND_URL.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export type Env = typeof env;
