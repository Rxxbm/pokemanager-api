import { ListTrainersUseCase } from '@application/useCases/listTrainers';
import { GetTrainerByIdUseCase } from '@application/useCases/getTrainerById';
import { UpdateTrainerUseCase } from '@application/useCases/updateTrainer';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerTeam';
import { SearchPokedexUseCase } from '@application/useCases/searchPokedex';
import { NotFoundError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { InMemoryCaptureRepository } from '@tests/mocks/inMemoryCapture.repository';
import { FakePokeApiGateway } from '@tests/mocks/fakePokeApi.gateway';
import { makeCapture, makeTrainer } from '@tests/helpers/factories';

describe('Treinadores, Time e Pokédex — Casos de Uso (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    await trainerRepository.create(
      makeTrainer({ id: 'ash', password: 'hashed_x', role: 'GYM_LEADER' }),
    );
  });

  it('ListTrainersUseCase deve listar os treinadores', async () => {
    expect(
      await new ListTrainersUseCase(trainerRepository).execute(),
    ).toHaveLength(1);
  });

  it('GetTrainerByIdUseCase deve retornar o treinador ou lançar 404', async () => {
    const sut = new GetTrainerByIdUseCase(trainerRepository);

    expect((await sut.execute('ash')).id).toBe('ash');
    await expect(sut.execute('ghost')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('UpdateTrainerUseCase deve atualizar o perfil preservando senha e papel', async () => {
    const sut = new UpdateTrainerUseCase(trainerRepository);

    const updated = await sut.execute('ash', { city: 'Viridian' });

    expect(updated.city).toBe('Viridian');
    expect(updated.password).toBe('hashed_x');
    expect(updated.role).toBe('GYM_LEADER');
    await expect(sut.execute('ghost', {})).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('GetTrainerTeamUseCase deve retornar apenas o time ativo', async () => {
    const captureRepository = new InMemoryCaptureRepository();
    await captureRepository.create(makeCapture({ trainerId: 'ash' }));
    await captureRepository.create(
      makeCapture({ trainerId: 'ash', active: false }),
    );
    const sut = new GetTrainerTeamUseCase(trainerRepository, captureRepository);

    expect(await sut.execute('ash')).toHaveLength(1);
    await expect(sut.execute('ghost')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('SearchPokedexUseCase deve consultar o gateway ou lançar 404', async () => {
    const sut = new SearchPokedexUseCase(new FakePokeApiGateway());

    expect((await sut.execute('pikachu')).pokedexNumber).toBe(25);
    await expect(sut.execute('agumon')).rejects.toBeInstanceOf(NotFoundError);
  });
});
