import request from 'supertest';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';

describe('Healthcheck e Documentação (Integration)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('GET /health deve validar a conexão com o PostgreSQL', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: 'healthy',
      database: 'connected',
    });
  });

  it('GET /api/docs deve servir o Swagger UI', async () => {
    const response = await request(app).get('/api/docs/').redirects(1);

    expect(response.status).toBe(200);
    expect(response.text).toContain('swagger-ui');
  });
});
