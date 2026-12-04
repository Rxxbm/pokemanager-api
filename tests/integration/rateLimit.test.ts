import request from 'supertest';
import { app } from '@main/app';
import { env } from '@infrastructure/config/env';
import { prisma } from '@infrastructure/database/prisma/client';

describe('Rate Limiting anti força bruta (Integration)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it(`deve bloquear com HTTP 429 após ${env.AUTH_RATE_LIMIT_MAX} tentativas de login falhas`, async () => {
    const attempt = () =>
      request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'ataque@hacker.com', password: 'errada' });

    for (let i = 0; i < env.AUTH_RATE_LIMIT_MAX; i++) {
      const response = await attempt();
      expect(response.status).toBe(401);
    }

    // A próxima tentativa é barrada na borda antes de tocar no banco
    const blocked = await attempt();

    expect(blocked.status).toBe(429);
    expect(blocked.body).toMatchObject({ status: 'error', statusCode: 429 });
    expect(blocked.headers['retry-after']).toBeDefined();
  });
});
