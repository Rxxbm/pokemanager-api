import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import { env } from '@infrastructure/config/env';
import { logger } from '@infrastructure/observability/logger';
import { helmetOptions } from '@infrastructure/http/config/helmetOptions';
import { corsOptions } from '@infrastructure/http/config/corsOptions';
import { apiRateLimiter } from '@infrastructure/http/middlewares/rateLimiter';
import { sanitizeRequest } from '@infrastructure/http/middlewares/sanitizeRequest';
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';
import { healthRoutes } from '@infrastructure/http/routes/health.routes';
import { routes } from '@infrastructure/http/routes';
import { setupSwagger } from '@main/config/swagger';

const app: Express = express();

// Atrás de um proxy (Render), usa o IP real do cliente no rate limit
app.set('trust proxy', env.TRUST_PROXY);

/* [PONTO 1] HEADERS DEFENSIVOS COM HELMET ---------------------------------- */
// HSTS, No-Sniff, Frameguard e sem X-Powered-By, até em respostas 403/429
app.use(helmet(helmetOptions));

/* LOGS ESTRUTURADOS (PINO) -------------------------------------------------- */
app.use(
  pinoHttp({
    logger,
    // Não polui os logs com as chamadas automáticas de healthcheck
    autoLogging: { ignore: (req) => req.url === '/health' },
  }),
);

/* [PONTO 2] ISOLAMENTO DE ORIGEM (CORS RESTRITIVO) ------------------------- */
app.use(cors(corsOptions));

/* HEALTHCHECK (antes do rate limit: o monitoramento nunca é bloqueado) ----- */
app.use(healthRoutes);

/* [PONTO 3] RATE LIMITING GLOBAL (ANTI-DOS) -------------------------------- */
// Rejeita no nível do IP antes de gastar memória com o parse do body
app.use('/api', apiRateLimiter);

/* BODY PARSERS COM LIMITE DE CARGA ----------------------------------------- */
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

/* [PONTO 4] SANITIZAÇÃO DE ENTRADA (ANTI-XSS & ANTI-NOSQL INJECTION) ------- */
app.use(sanitizeRequest);

/* DOCUMENTAÇÃO DA API (SWAGGER UI) ----------------------------------------- */
setupSwagger(app);

/* ROTEAMENTO PRINCIPAL (o rate limit estrito fica nas rotas de auth) ------- */
app.use('/api/v1', routes);

/* TRATAMENTO GLOBAL DE EXCEÇÕES (OBRIGATORIAMENTE NO FINAL) ----------------- */
app.use(errorHandler);

export { app };
