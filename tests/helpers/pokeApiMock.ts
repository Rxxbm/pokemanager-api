import nock from 'nock';
import { env } from '@infrastructure/config/env';

// Resposta (parcial) no formato bruto da PokéAPI: GET /pokemon/{name}
export const pokeApiPokemon = (id: number, name: string, types: string[]) => ({
  id,
  name,
  height: 4,
  weight: 60,
  types: types.map((type, index) => ({
    slot: index + 1,
    type: { name: type },
  })),
  stats: [
    { base_stat: 35, stat: { name: 'hp' } },
    { base_stat: 55, stat: { name: 'attack' } },
    { base_stat: 40, stat: { name: 'defense' } },
    { base_stat: 50, stat: { name: 'special-attack' } },
    { base_stat: 50, stat: { name: 'special-defense' } },
    { base_stat: 90, stat: { name: 'speed' } },
  ],
  sprites: {
    front_default: `https://sprites/${id}.png`,
    other: {
      'official-artwork': { front_default: `https://artwork/${id}.png` },
    },
  },
});

/** Intercepta a chamada HTTP de saída para a PokéAPI (teste hermético). */
export const mockPokeApi = () => nock(env.POKEAPI_BASE_URL);

export const mockPokemonFound = (
  name = 'pikachu',
  id = 25,
  types = ['electric'],
) =>
  mockPokeApi()
    .get(`/pokemon/${name}`)
    .reply(200, pokeApiPokemon(id, name, types));

export const mockPokemonNotFound = (name: string) =>
  mockPokeApi().get(`/pokemon/${name}`).reply(404, 'Not Found');

/** Bloqueia a internet nos testes: só o servidor local do Supertest passa. */
export const disableExternalNetwork = () => {
  nock.disableNetConnect();
  nock.enableNetConnect(/(127\.0\.0\.1|localhost|\[::1\])/);
};
