import { app } from './app';
import { env } from '@infrastructure/config/env';
import { logger } from '@infrastructure/observability/logger';
import { prisma } from '@infrastructure/database/prisma/client';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(env.PORT, () => {
  logger.info(
    `🚀 PokéManager API rodando em modo [${env.NODE_ENV}] na porta ${env.PORT}`,
  );
  logger.info(`📖 Swagger disponível em http://localhost:${env.PORT}/api/docs`);
});

// Graceful Shutdown: para de aceitar conexões, conclui as requisições ativas
// e fecha o pool do PostgreSQL antes de encerrar (SIGTERM do Docker/Render).
let shuttingDown = false;

function gracefulShutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.warn(
    `⚠️ Sinal ${signal} recebido. Encerrando servidor HTTP e conexões...`,
  );

  server.close(async () => {
    await prisma.$disconnect();
    logger.info('✅ Conexões encerradas com segurança. Processo finalizado.');
    process.exit(0);
  });

  // Força a saída caso alguma conexão fique presa
  setTimeout(() => {
    logger.error('❌ Tempo limite de encerramento excedido. Forçando saída.');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
