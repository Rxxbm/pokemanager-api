import { Router, Request, Response } from 'express';
import { prisma } from '@infrastructure/database/prisma/client';

const healthRoutes = Router();

// Healthcheck profundo: valida a API e o pool de conexões do PostgreSQL.
// Usado pelo Render (Health Check Path) e pelo healthcheck do Docker.
healthRoutes.get('/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: 'connected',
    });
  } catch {
    return res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
    });
  }
});

export { healthRoutes };
