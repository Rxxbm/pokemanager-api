import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { MAX_TEAM_SIZE } from '@domain/entities/capture.entity';
import { NotFoundError, TeamFullError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { InMemoryCaptureRepository } from '@tests/mocks/inMemoryCapture.repository';
import { FakePokeApiGateway } from '@tests/mocks/fakePokeApi.gateway';
import { makeCapture, makeTrainer } from '@tests/helpers/factories';

describe('CapturePokemonUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let captureRepository: InMemoryCaptureRepository;
  let pokeApiGateway: FakePokeApiGateway;
  let sut: CapturePokemonUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    captureRepository = new InMemoryCaptureRepository();
    pokeApiGateway = new FakePokeApiGateway();
    sut = new CapturePokemonUseCase(
      trainerRepository,
      captureRepository,
      pokeApiGateway,
    );
  });

  it('deve capturar o Pokémon com os dados oficiais da PokéAPI e salvar no time ativo', async () => {
    // Arrange
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);

    // Act
    const capture = await sut.execute({
      trainerId: trainer.id,
      pokemonName: 'pikachu',
    });

    // Assert
    expect(capture.trainerId).toBe(trainer.id);
    expect(capture.pokedexNumber).toBe(25);
    expect(capture.types).toEqual(['ELECTRIC']);
    expect(capture.stats).toEqual({
      hp: 35,
      attack: 55,
      defense: 40,
      speed: 90,
    });
    expect(capture.active).toBe(true);
    expect(captureRepository.items).toHaveLength(1);
  });

  it(`deve permitir a captura até o limite de ${MAX_TEAM_SIZE} Pokémons (fronteira válida)`, async () => {
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);

    for (let i = 0; i < MAX_TEAM_SIZE - 1; i++) {
      await captureRepository.create(makeCapture({ trainerId: trainer.id }));
    }

    await sut.execute({ trainerId: trainer.id, pokemonName: 'bulbasaur' });

    expect(await captureRepository.countActiveByTrainer(trainer.id)).toBe(
      MAX_TEAM_SIZE,
    );
  });

  it(`deve lançar TeamFullError ao tentar capturar o ${MAX_TEAM_SIZE + 1}º Pokémon, sem consultar a PokéAPI`, async () => {
    // Arrange: time ativo já cheio
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await captureRepository.create(makeCapture({ trainerId: trainer.id }));
    }

    // Act & Assert
    await expect(
      sut.execute({ trainerId: trainer.id, pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(TeamFullError);

    expect(pokeApiGateway.calls).toHaveLength(0);
    expect(captureRepository.items).toHaveLength(MAX_TEAM_SIZE);
  });

  it('deve ignorar Pokémons soltos (inativos) na contagem do limite do time', async () => {
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await captureRepository.create(
        makeCapture({ trainerId: trainer.id, active: i !== 0 }),
      );
    }

    await expect(
      sut.execute({ trainerId: trainer.id, pokemonName: 'pikachu' }),
    ).resolves.toBeDefined();
  });

  it('deve isolar o limite por treinador (o time de outro treinador não conta)', async () => {
    const ash = makeTrainer();
    const misty = makeTrainer({ name: 'Misty' });
    await trainerRepository.create(ash);
    await trainerRepository.create(misty);
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      await captureRepository.create(makeCapture({ trainerId: misty.id }));
    }

    await expect(
      sut.execute({ trainerId: ash.id, pokemonName: 'pikachu' }),
    ).resolves.toBeDefined();
  });

  it('deve lançar NotFoundError quando o treinador não existir', async () => {
    await expect(
      sut.execute({ trainerId: 'inexistente', pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('deve lançar NotFoundError quando o Pokémon não existir na PokéAPI', async () => {
    const trainer = makeTrainer();
    await trainerRepository.create(trainer);

    await expect(
      sut.execute({ trainerId: trainer.id, pokemonName: 'digimon' }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(captureRepository.items).toHaveLength(0);
  });
});
