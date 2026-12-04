import { SearchPokedexUseCase } from '@application/useCases/searchPokedex';
import { PokedexController } from '@infrastructure/http/controllers/pokedex.controller';
import { pokeApiGateway } from './makeProviders.factory';

export function makePokedexController(): PokedexController {
  const searchPokedexUseCase = new SearchPokedexUseCase(pokeApiGateway);

  return new PokedexController(searchPokedexUseCase);
}
