import request from 'supertest';
import nock from 'nock';
import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/client';
import {
  disableExternalNetwork,
  mockPokeApi,
  mockPokemonFound,
  mockPokemonNotFound,
} from '../helpers/pokeApiMock';

describe('Integração com a PokéAPI — teste hermético com nock (Integration)', () => {
  beforeAll(() => {
    disableExternalNetwork();
  });

  afterEach(() => {
    nock.cleanAll();
  });

  afterAll(async () => {
    nock.enableNetConnect();
    nock.restore(); // desfaz a interceptação HTTP ao fim do arquivo
    await prisma.$disconnect();
  });

  it('GET /pokedex/search deve retornar o DTO formatado (200)', async () => {
    mockPokemonFound('bulbasaur', 1, ['grass', 'poison']);

    const response = await request(app).get(
      '/api/v1/pokedex/search?name=Bulbasaur',
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      pokedexNumber: 1,
      name: 'bulbasaur',
      types: ['GRASS', 'POISON'],
      heightMeters: 0.4,
      weightKg: 6,
    });
  });

  it('deve retornar 404 quando a PokéAPI não encontrar o Pokémon', async () => {
    mockPokemonNotFound('agumon');

    const response = await request(app).get(
      '/api/v1/pokedex/search?name=agumon',
    );

    expect(response.status).toBe(404);
  });

  it('deve retornar 502 quando a PokéAPI responder com erro', async () => {
    mockPokeApi().get('/pokemon/mew').reply(500);

    const response = await request(app).get('/api/v1/pokedex/search?name=mew');

    expect(response.status).toBe(502);
  });
});
