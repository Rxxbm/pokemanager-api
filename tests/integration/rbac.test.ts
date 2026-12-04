import request from 'supertest';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/resetDb';
import {
  AuthenticatedTrainer,
  createAuthenticatedTrainer,
} from '../helpers/auth';

const bearer = (trainer: AuthenticatedTrainer) => ({
  Authorization: `Bearer ${trainer.token}`,
});

const pikachu = {
  id: '25',
  name: 'Pikachu',
  type: 'ELECTRIC',
  hp: 35,
  attack: 55,
  defense: 40,
  level: 5,
};

describe('Controle de Acesso Baseado em Papéis - RBAC (Integration)', () => {
  let ash: AuthenticatedTrainer;
  let brock: AuthenticatedTrainer;
  let oak: AuthenticatedTrainer;

  beforeEach(async () => {
    await resetDatabase();
    ash = await createAuthenticatedTrainer(app, 'TRAINER', 'Ash Ketchum');
    brock = await createAuthenticatedTrainer(app, 'GYM_LEADER', 'Brock');
    oak = await createAuthenticatedTrainer(app, 'ADMIN', 'Professor Oak');
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  const changeRole = (
    actor: AuthenticatedTrainer | null,
    id: string,
    role: string,
  ) => {
    const req = request(app)
      .patch(`/api/v1/trainers/${id}/role`)
      .send({ role });
    return actor ? req.set(bearer(actor)) : req;
  };

  describe('PATCH /trainers/:id/role', () => {
    it('deve retornar 401 sem token e 403 para TRAINER', async () => {
      expect((await changeRole(null, ash.id, 'GYM_LEADER')).status).toBe(401);
      expect((await changeRole(ash, ash.id, 'ADMIN')).status).toBe(403);
    });

    it('deve permitir que o GYM_LEADER promova um TRAINER a GYM_LEADER', async () => {
      const response = await changeRole(brock, ash.id, 'GYM_LEADER');

      expect(response.status).toBe(200);
      expect(response.body.data).toMatchObject({
        id: ash.id,
        role: 'GYM_LEADER',
      });
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('deve impedir que o GYM_LEADER conceda ADMIN (403)', async () => {
      const response = await changeRole(brock, brock.id, 'ADMIN');
      expect(response.status).toBe(403);
    });

    it('deve permitir que o ADMIN conceda ADMIN e o novo papel valer após o refresh', async () => {
      const response = await changeRole(oak, ash.id, 'ADMIN');
      expect(response.status).toBe(200);

      const refreshed = await request(app)
        .post('/api/v1/auth/refresh-token')
        .send({ refreshToken: ash.refreshToken });
      const me = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${refreshed.body.data.token}`);

      expect(me.body.data.role).toBe('ADMIN');
    });

    it('deve validar o papel informado (400)', async () => {
      const response = await changeRole(oak, ash.id, 'CHAMPION');
      expect(response.status).toBe(400);
    });
  });

  describe('Catálogo de Pokémons (escrita restrita)', () => {
    it('deve bloquear TRAINER (403) e liberar GYM_LEADER (201) no cadastro', async () => {
      const forbidden = await request(app)
        .post('/api/v1/pokemons')
        .set(bearer(ash))
        .send(pikachu);
      const created = await request(app)
        .post('/api/v1/pokemons')
        .set(bearer(brock))
        .send(pikachu);

      expect(forbidden.status).toBe(403);
      expect(created.status).toBe(201);

      // Leitura continua pública
      const publicRead = await request(app).get('/api/v1/pokemons/25');
      expect(publicRead.status).toBe(200);
    });

    it('deve exigir token para remover Pokémons (401)', async () => {
      const response = await request(app).delete('/api/v1/pokemons/25');
      expect(response.status).toBe(401);
    });
  });

  describe('Treinadores', () => {
    it('GET /trainers deve ser restrito a GYM_LEADER/ADMIN e nunca expor senhas', async () => {
      const forbidden = await request(app)
        .get('/api/v1/trainers')
        .set(bearer(ash));
      const allowed = await request(app)
        .get('/api/v1/trainers')
        .set(bearer(oak));

      expect(forbidden.status).toBe(403);
      expect(allowed.status).toBe(200);
      expect(allowed.body.data).toHaveLength(3);
      for (const trainer of allowed.body.data) {
        expect(trainer).not.toHaveProperty('password');
      }
    });

    it('PUT /trainers/:id deve permitir editar apenas o próprio perfil (ou ADMIN)', async () => {
      const other = await request(app)
        .put(`/api/v1/trainers/${brock.id}`)
        .set(bearer(ash))
        .send({ city: 'Hackeada' });
      const own = await request(app)
        .put(`/api/v1/trainers/${ash.id}`)
        .set(bearer(ash))
        .send({ city: 'Viridian City' });
      const admin = await request(app)
        .put(`/api/v1/trainers/${ash.id}`)
        .set(bearer(oak))
        .send({ name: 'Ash K.' });

      expect(other.status).toBe(403);
      expect(own.status).toBe(200);
      expect(own.body.data.city).toBe('Viridian City');
      expect(admin.status).toBe(200);
    });
  });
});
