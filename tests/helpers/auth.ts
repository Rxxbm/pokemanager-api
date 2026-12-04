import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { Express } from 'express';
import { Role } from '@domain/entities/trainer.entity';
import { prisma } from '@infrastructure/database/prisma/client';

export const DEFAULT_PASSWORD = 'pikachuMaster123';

export interface AuthenticatedTrainer {
  id: string;
  email: string;
  token: string;
  refreshToken: string;
}

/**
 * Cadastra pela API (POST /auth/register), ajusta o papel direto no banco
 * quando necessário (como um seed faria) e faz login (POST /auth/login).
 */
export async function createAuthenticatedTrainer(
  app: Express,
  role: Role = 'TRAINER',
  name = 'Ash Ketchum',
): Promise<AuthenticatedTrainer> {
  const email = `trainer.${randomUUID().slice(0, 8)}@kanto.com`;

  const register = await request(app).post('/api/v1/auth/register').send({
    name,
    email,
    city: 'Pallet Town',
    password: DEFAULT_PASSWORD,
  });

  if (register.status !== 201) {
    throw new Error(`Falha no cadastro: ${JSON.stringify(register.body)}`);
  }

  if (role !== 'TRAINER') {
    await prisma.trainer.update({ where: { email }, data: { role } });
  }

  const login = await request(app)
    .post('/api/v1/auth/login')
    .send({ email, password: DEFAULT_PASSWORD });

  if (login.status !== 200) {
    throw new Error(`Falha no login: ${JSON.stringify(login.body)}`);
  }

  return {
    id: register.body.data.id,
    email,
    token: login.body.data.token,
    refreshToken: login.body.data.refreshToken,
  };
}
