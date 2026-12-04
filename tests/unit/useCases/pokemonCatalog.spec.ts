import { CreatePokemonUseCase } from '@application/useCases/createPokemon';
import { ListPokemonsUseCase } from '@application/useCases/listPokemons';
import { GetPokemonByIdUseCase } from '@application/useCases/getPokemonById';
import { UpdatePokemonUseCase } from '@application/useCases/updatePokemon';
import { UpdatePokemonLevelUseCase } from '@application/useCases/updatePokemonLevel';
import { DeletePokemonUseCase } from '@application/useCases/deletePokemon';
import { SearchPokemonsByNameUseCase } from '@application/useCases/searchPokemonsByName';
import { CountPokemonsUseCase } from '@application/useCases/countPokemons';
import { InMemoryPokemonRepository } from '@infrastructure/database/inMemoryPokemon.repository';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { makeTrainer } from '@tests/helpers/factories';

const pikachu = {
  id: '25',
  name: 'Pikachu',
  type: 'ELECTRIC',
  hp: 35,
  attack: 55,
  defense: 40,
  level: 5,
};

describe('Catálogo de Pokémons — Casos de Uso (Unit)', () => {
  let pokemonRepository: InMemoryPokemonRepository;
  let trainerRepository: InMemoryTrainerRepository;

  beforeEach(() => {
    pokemonRepository = new InMemoryPokemonRepository();
    trainerRepository = new InMemoryTrainerRepository();
  });

  const create = (data = pikachu) =>
    new CreatePokemonUseCase(pokemonRepository, trainerRepository).execute(
      data,
    );

  describe('CreatePokemonUseCase', () => {
    it('deve cadastrar um Pokémon no catálogo', async () => {
      const pokemon = await create();

      expect(pokemon.name).toBe('Pikachu');
      expect(pokemonRepository.items).toHaveLength(1);
    });

    it('deve usar nível 1 quando o nível não for informado', async () => {
      const pokemon = await create({ ...pikachu, level: undefined as never });

      expect(pokemon.level).toBe(1);
    });

    it('deve vincular o Pokémon a um treinador existente', async () => {
      const trainer = makeTrainer();
      await trainerRepository.create(trainer);

      const pokemon = await new CreatePokemonUseCase(
        pokemonRepository,
        trainerRepository,
      ).execute({ ...pikachu, trainerId: trainer.id });

      expect(pokemon.trainerId).toBe(trainer.id);
    });

    it('deve rejeitar ID duplicado (409)', async () => {
      await create();
      await expect(create()).rejects.toMatchObject({ statusCode: 409 });
    });

    it('deve rejeitar treinador inexistente (404)', async () => {
      await expect(
        new CreatePokemonUseCase(pokemonRepository, trainerRepository).execute({
          ...pikachu,
          trainerId: 'ghost',
        }),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('Consultas', () => {
    beforeEach(async () => {
      await create();
      await create({
        ...pikachu,
        id: '4',
        name: 'Charmander',
        type: 'FIRE',
        level: 50,
      });
    });

    it('ListPokemonsUseCase deve filtrar por tipo e faixa de nível', async () => {
      const sut = new ListPokemonsUseCase(pokemonRepository);

      expect(await sut.execute()).toHaveLength(2);
      expect(await sut.execute({ type: 'fire' })).toHaveLength(1);
      expect(await sut.execute({ minLevel: 10, maxLevel: 100 })).toHaveLength(
        1,
      );
    });

    it('GetPokemonByIdUseCase deve retornar o Pokémon ou lançar 404', async () => {
      const sut = new GetPokemonByIdUseCase(pokemonRepository);

      expect((await sut.execute('25')).name).toBe('Pikachu');
      await expect(sut.execute('999')).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('SearchPokemonsByNameUseCase deve buscar por nome parcial', async () => {
      const sut = new SearchPokemonsByNameUseCase(pokemonRepository);

      expect(await sut.execute('  char ')).toHaveLength(1);
      await expect(sut.execute('   ')).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it('CountPokemonsUseCase deve contar o catálogo', async () => {
      expect(await new CountPokemonsUseCase(pokemonRepository).execute()).toBe(
        2,
      );
    });
  });

  describe('Alterações', () => {
    beforeEach(async () => {
      await create();
    });

    it('UpdatePokemonUseCase deve atualizar parcialmente mantendo os demais dados', async () => {
      const sut = new UpdatePokemonUseCase(
        pokemonRepository,
        trainerRepository,
      );

      const updated = await sut.execute('25', { attack: 90 });

      expect(updated.attack).toBe(90);
      expect(updated.defense).toBe(40);
      await expect(sut.execute('999', {})).rejects.toMatchObject({
        statusCode: 404,
      });
      await expect(
        sut.execute('25', { trainerId: 'ghost' }),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it('UpdatePokemonUseCase deve vincular a um treinador existente', async () => {
      const trainer = makeTrainer();
      await trainerRepository.create(trainer);

      const updated = await new UpdatePokemonUseCase(
        pokemonRepository,
        trainerRepository,
      ).execute('25', { trainerId: trainer.id });

      expect(updated.trainerId).toBe(trainer.id);
    });

    it('UpdatePokemonLevelUseCase deve validar a faixa 1–100', async () => {
      const sut = new UpdatePokemonLevelUseCase(pokemonRepository);

      expect((await sut.execute('25', 36)).level).toBe(36);
      await expect(sut.execute('25', 101)).rejects.toMatchObject({
        statusCode: 400,
      });
      await expect(sut.execute('999', 10)).rejects.toMatchObject({
        statusCode: 404,
      });
    });

    it('DeletePokemonUseCase deve remover ou lançar 404', async () => {
      const sut = new DeletePokemonUseCase(pokemonRepository);

      await sut.execute('25');
      expect(pokemonRepository.items).toHaveLength(0);
      await expect(sut.execute('25')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});
