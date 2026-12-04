import request from 'supertest';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/resetDb';
import { DEFAULT_PASSWORD } from '../helpers/auth';

const trainer = {
  name: 'Cynthia Champion',
  email: 'cynthia@sinnoh.com',
  city: 'Celestic Town',
  password: 'garchompStrongPassword123',
};

const login = () =>
  request(app)
    .post('/api/v1/auth/login')
    .send({ email: trainer.email, password: trainer.password });

describe('Fluxo de Autenticação JWT + Refresh Token (Integration)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('POST /auth/register deve cadastrar com senha criptografada, papel TRAINER e sem vazar o hash', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...trainer, role: 'ADMIN' }); // tentativa de mass assignment

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      name: trainer.name,
      email: trainer.email,
      role: 'TRAINER',
    });
    expect(response.body.data).not.toHaveProperty('password');

    const stored = await prisma.trainer.findUniqueOrThrow({
      where: { email: trainer.email },
    });
    expect(stored.role).toBe('TRAINER');
    expect(stored.password).not.toBe(trainer.password);
    expect(stored.password).toMatch(/^\$2[aby]\$10\$/); // hash bcrypt
  });

  it('POST /auth/register deve retornar 409 para e-mail duplicado', async () => {
    await request(app).post('/api/v1/auth/register').send(trainer);

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...trainer, email: trainer.email.toUpperCase() });

    expect(response.status).toBe(409);
  });

  it('deve cadastrar, logar, acessar /me, renovar (rotação) e encerrar a sessão', async () => {
    // 1. Cadastro
    await request(app).post('/api/v1/auth/register').send(trainer).expect(201);

    // 2. Login: Bearer Token + Refresh Token (corpo e cookie HttpOnly)
    const loginResponse = await login();
    expect(loginResponse.status).toBe(200);
    const { token, refreshToken, tokenType } = loginResponse.body.data;
    expect(tokenType).toBe('Bearer');
    expect(token.split('.')).toHaveLength(3); // JWT
    expect(refreshToken).toMatch(/^[0-9a-f-]{36}$/);
    expect(loginResponse.body.data.trainer).not.toHaveProperty('password');
    expect(loginResponse.headers['set-cookie'][0]).toMatch(
      /^refreshToken=.+HttpOnly; SameSite=Strict/,
    );

    // 3. Rota protegida
    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data).toMatchObject({
      email: trainer.email,
      role: 'TRAINER',
    });
    expect(me.body.data).not.toHaveProperty('password');

    // 4. Refresh: novo par e rotação do refresh token
    const refreshed = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.refreshToken).not.toBe(refreshToken);

    // 5. O refresh token antigo foi queimado (reuso = 401)
    const reuse = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken });
    expect(reuse.status).toBe(401);

    // 6. Logout com o novo access token
    const newToken = refreshed.body.data.token;
    const logout = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${newToken}`);
    expect(logout.status).toBe(200);

    // 7. Token revogado na blacklist e sessão longa encerrada
    const blocked = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${newToken}`);
    expect(blocked.status).toBe(401);
    expect(blocked.body.message).toMatch(/Sessão encerrada/);

    const refreshAfterLogout = await request(app)
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: refreshed.body.data.refreshToken });
    expect(refreshAfterLogout.status).toBe(401);
  });

  it('POST /auth/refresh-token deve aceitar o refresh token pelo cookie HttpOnly', async () => {
    await request(app).post('/api/v1/auth/register').send(trainer);
    const loginResponse = await login();
    const cookie = loginResponse.headers['set-cookie'][0].split(';')[0];

    const response = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Cookie', cookie);

    expect(response.status).toBe(200);
    expect(response.body.data.token).toBeDefined();
  });

  it('POST /auth/login deve retornar 401 com a mesma mensagem para senha errada e e-mail inexistente', async () => {
    await request(app).post('/api/v1/auth/register').send(trainer);

    const wrongPassword = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: trainer.email, password: DEFAULT_PASSWORD });
    const unknownEmail = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ninguem@kanto.com', password: DEFAULT_PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it('POST /auth/refresh-token sem token deve retornar 401', async () => {
    const response = await request(app).post('/api/v1/auth/refresh-token');
    expect(response.status).toBe(401);
  });
});
