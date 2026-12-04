import { randomUUID } from 'node:crypto';
import request from 'supertest';
import nock from 'nock';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/resetDb';
import {
  AuthenticatedTrainer,
  createAuthenticatedTrainer,
} from '../helpers/auth';
import {
  disableExternalNetwork,
  mockPokemonFound,
  mockPokemonNotFound,
} from '../helpers/pokeApiMock';

const bearer = (trainer: AuthenticatedTrainer) => ({
  Authorization: `Bearer ${trainer.token}`,
});

const catchPokemon = (trainer: AuthenticatedTrainer, pokemonName: string) =>
  request(app)
    .post('/api/v1/me/team/catch')
    .set(bearer(trainer))
    .send({ pokemonName });

describe('Time do Treinador autenticado — /me/team (Integration)', () => {
  let ash: AuthenticatedTrainer;

  beforeAll(() => {
    disableExternalNetwork();
  });

  beforeEach(async () => {
    await resetDatabase();
    nock.cleanAll();
    ash = await createAuthenticatedTrainer(app);
  });

  afterAll(async () => {
    nock.cleanAll();
    nock.enableNetConnect();
    nock.restore(); // desfaz a interceptação HTTP ao fim do arquivo
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('POST /me/team/catch deve capturar usando o ID do JWT e GET /me/team deve listar o time', async () => {
    const scope = mockPokemonFound('pikachu', 25, ['electric']);

    const caught = await catchPokemon(ash, 'Pikachu');

    expect(caught.status).toBe(201);
    expect(caught.body.data).toMatchObject({
      pokedexNumber: 25,
      name: 'pikachu',
      types: ['ELECTRIC'],
      imageUrl: 'https://artwork/25.png',
      stats: { hp: 35, attack: 55, defense: 40, speed: 90 },
    });
    expect(scope.isDone()).toBe(true);

    const team = await request(app).get('/api/v1/me/team').set(bearer(ash));
    expect(team.status).toBe(200);
    expect(team.body.data).toMatchObject({
      trainerId: ash.id,
      size: 1,
      maxSize: 6,
    });
    expect(team.body.data.pokemons[0].id).toBe(caught.body.data.id);
  });

  it('deve exigir autenticação nas rotas /me (401)', async () => {
    const noToken = await request(app)
      .post('/api/v1/me/team/catch')
      .send({ pokemonName: 'pikachu' });
    const badToken = await request(app)
      .get('/api/v1/me/team')
      .set('Authorization', 'Bearer token.invalido.aqui');

    expect(noToken.status).toBe(401);
    expect(badToken.status).toBe(401);
  });

  it('deve retornar 404 quando o Pokémon não existir na PokéAPI', async () => {
    mockPokemonNotFound('agumon');

    const response = await catchPokemon(ash, 'agumon');

    expect(response.status).toBe(404);
  });

  it('deve retornar 422 ao exceder o limite de 6 Pokémons no time ativo, sem chamar a PokéAPI', async () => {
    await prisma.capture.createMany({
      data: Array.from({ length: 6 }, (_, index) => ({
        trainerId: ash.id,
        pokedexNumber: index + 1,
        name: `pokemon-${index + 1}`,
        types: ['NORMAL'],
        hp: 10,
        attack: 10,
        defense: 10,
        speed: 10,
      })),
    });
    const scope = mockPokemonFound('mew', 151, ['psychic']);

    const response = await catchPokemon(ash, 'mew');

    expect(response.status).toBe(422);
    expect(response.body.details).toEqual({ maxTeamSize: 6 });
    expect(scope.isDone()).toBe(false); // a regra é validada antes da API externa
  });

  it('DELETE /me/team/:captureId deve soltar o Pokémon do próprio dono (204)', async () => {
    mockPokemonFound();
    const caught = await catchPokemon(ash, 'pikachu');

    const response = await request(app)
      .delete(`/api/v1/me/team/${caught.body.data.id}`)
      .set(bearer(ash));

    expect(response.status).toBe(204);
    const team = await request(app).get('/api/v1/me/team').set(bearer(ash));
    expect(team.body.data.size).toBe(0);

    // Soltar de novo: já não está no time ativo
    const again = await request(app)
      .delete(`/api/v1/me/team/${caught.body.data.id}`)
      .set(bearer(ash));
    expect(again.status).toBe(404);
  });

  it('DELETE /me/team/:captureId deve impedir que outro treinador solte o Pokémon (403), mas permitir ao ADMIN', async () => {
    mockPokemonFound();
    const caught = await catchPokemon(ash, 'pikachu');
    const gary = await createAuthenticatedTrainer(app, 'TRAINER', 'Gary Oak');
    const oak = await createAuthenticatedTrainer(app, 'ADMIN', 'Prof. Oak');

    const forbidden = await request(app)
      .delete(`/api/v1/me/team/${caught.body.data.id}`)
      .set(bearer(gary));
    expect(forbidden.status).toBe(403);

    const allowed = await request(app)
      .delete(`/api/v1/me/team/${caught.body.data.id}`)
      .set(bearer(oak));
    expect(allowed.status).toBe(204);
  });

  it('DELETE /me/team/:captureId deve validar o UUID (400) e captura inexistente (404)', async () => {
    const invalid = await request(app)
      .delete('/api/v1/me/team/123')
      .set(bearer(ash));
    const missing = await request(app)
      .delete(`/api/v1/me/team/${randomUUID()}`)
      .set(bearer(ash));

    expect(invalid.status).toBe(400);
    expect(missing.status).toBe(404);
  });

  it('POST /trainers/:trainerId/captures (Entrega 2) deve exigir ser o dono do treinador', async () => {
    mockPokemonFound();
    const gary = await createAuthenticatedTrainer(app, 'TRAINER', 'Gary Oak');

    const forbidden = await request(app)
      .post(`/api/v1/trainers/${ash.id}/captures`)
      .set(bearer(gary))
      .send({ pokemonName: 'pikachu' });
    const own = await request(app)
      .post(`/api/v1/trainers/${ash.id}/captures`)
      .set(bearer(ash))
      .send({ pokemonName: 'pikachu' });

    expect(forbidden.status).toBe(403);
    expect(own.status).toBe(201);
  });
});
