import { Pool } from 'pg';
import { logger } from '@infrastructure/observability/logger';

export const postgresPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

postgresPool.on('connect', () => {
  logger.info('[database]: Conexão com o PostgreSQL estabelecida com sucesso!');
});

postgresPool.on('error', (err) => {
  logger.error({ err }, '[database]: Erro inesperado no pool do PostgreSQL');
});
