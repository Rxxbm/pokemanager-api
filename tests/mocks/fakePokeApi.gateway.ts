import {
  IPokeApiGateway,
  PokedexPokemon,
} from '@domain/providers/pokeApi.gateway';

export const makePokedexPokemon = (
  overrides: Partial<PokedexPokemon> = {},
): PokedexPokemon => ({
  pokedexNumber: 25,
  name: 'pikachu',
  types: ['ELECTRIC'],
  imageUrl: 'https://img.pokemondb.net/pikachu.png',
  heightMeters: 0.4,
  weightKg: 6,
  stats: {
    hp: 35,
    attack: 55,
    defense: 40,
    specialAttack: 50,
    specialDefense: 50,
    speed: 90,
  },
  ...overrides,
});

// Stub da PokéAPI: responde a partir de um "catálogo" em memória e registra
// quantas consultas foram feitas (spy simples).
export class FakePokeApiGateway implements IPokeApiGateway {
  public calls: string[] = [];
  public catalog = new Map<string, PokedexPokemon>([
    ['pikachu', makePokedexPokemon()],
    [
      'bulbasaur',
      makePokedexPokemon({
        pokedexNumber: 1,
        name: 'bulbasaur',
        types: ['GRASS', 'POISON'],
      }),
    ],
  ]);

  async findByName(name: string): Promise<PokedexPokemon | null> {
    this.calls.push(name);
    return this.catalog.get(name.toLowerCase()) ?? null;
  }
}
