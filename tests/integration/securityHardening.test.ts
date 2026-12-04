import request from 'supertest';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/resetDb';

describe('Hardening OWASP de Borda (Integration)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('deve aplicar os headers do Helmet e ocultar o X-Powered-By', async () => {
    const response = await request(app).get('/api/v1/pokemons');

    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['strict-transport-security']).toContain(
      'max-age=31536000',
    );
    expect(response.headers['content-security-policy']).toBeDefined();
    expect(response.headers['ratelimit-policy']).toBeDefined();
  });

  it('deve sanitizar tags maliciosas (XSS) no payload antes de salvar no banco', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: '<script>alert("xss")</script>Red Trainer',
      email: 'red@kanto.com',
      city: '<img src=x onerror=alert(1)>Pallet',
      password: 'charizardFire123',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe('Red Trainer');
    expect(response.body.data.city).toBe('Pallet');
  });

  it('deve neutralizar operadores de injeção ($gt) e responder 400 pelo Zod', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: { $gt: '' }, password: { $ne: null } });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Dados de entrada inválidos');
  });

  it('deve retornar 400 estruturado para e-mail inválido e senha curta', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'email-invalido', city: 'X', password: '123' });

    expect(response.status).toBe(400);
    const fields = response.body.details.map(
      (detail: { field: string }) => detail.field,
    );
    expect(fields).toEqual(
      expect.arrayContaining(['name', 'email', 'city', 'password']),
    );
  });

  it.each([
    ['sem cabeçalho', undefined],
    ['com esquema errado', 'Basic dXNlcjpwYXNz'],
    ['com token adulterado', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.xxx'],
  ])('deve retornar 401 em rota protegida %s', async (_label, header) => {
    const req = request(app).get('/api/v1/auth/me');
    const response = await (header ? req.set('Authorization', header) : req);

    expect(response.status).toBe(401);
    expect(response.body.status).toBe('error');
  });

  it('deve recusar payloads maiores que 10kb (413)', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'x'.repeat(11 * 1024) });

    expect(response.status).toBe(413);
  });

  it('deve aplicar CORS restritivo: libera FRONTEND_URL e bloqueia outras origens', async () => {
    const allowed = await request(app)
      .get('/api/v1/pokemons')
      .set('Origin', 'http://localhost:3000');
    const blocked = await request(app)
      .get('/api/v1/pokemons')
      .set('Origin', 'https://site-malicioso.com');

    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
    expect(blocked.status).toBe(403);
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('não deve vazar stack trace em JSON malformado (400)', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');

    expect(response.status).toBe(400);
    expect(JSON.stringify(response.body)).not.toMatch(/at .*\.js/);
  });
});
