import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';
import { ForbiddenError, NotFoundError } from '@domain/errors/domain.errors';
import { InMemoryCaptureRepository } from '@tests/mocks/inMemoryCapture.repository';
import { makeCapture } from '@tests/helpers/factories';

describe('ReleasePokemonUseCase (Unit)', () => {
  let captureRepository: InMemoryCaptureRepository;
  let sut: ReleasePokemonUseCase;

  beforeEach(() => {
    captureRepository = new InMemoryCaptureRepository();
    sut = new ReleasePokemonUseCase(captureRepository);
  });

  it('deve permitir que o próprio dono solte o Pokémon (sai do time ativo)', async () => {
    const capture = makeCapture({ trainerId: 'ash' });
    await captureRepository.create(capture);

    await sut.execute({
      captureId: capture.id,
      currentTrainerId: 'ash',
      currentTrainerRole: 'TRAINER',
    });

    expect(await captureRepository.countActiveByTrainer('ash')).toBe(0);
  });

  it('deve lançar ForbiddenError quando outro treinador tentar soltar o Pokémon', async () => {
    const capture = makeCapture({ trainerId: 'ash' });
    await captureRepository.create(capture);

    await expect(
      sut.execute({
        captureId: capture.id,
        currentTrainerId: 'gary',
        currentTrainerRole: 'TRAINER',
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(await captureRepository.countActiveByTrainer('ash')).toBe(1);
  });

  it('não deve permitir que um GYM_LEADER solte Pokémons de outro treinador', async () => {
    const capture = makeCapture({ trainerId: 'ash' });
    await captureRepository.create(capture);

    await expect(
      sut.execute({
        captureId: capture.id,
        currentTrainerId: 'brock',
        currentTrainerRole: 'GYM_LEADER',
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('deve permitir que um ADMIN solte o Pokémon de qualquer treinador', async () => {
    const capture = makeCapture({ trainerId: 'ash' });
    await captureRepository.create(capture);

    await sut.execute({
      captureId: capture.id,
      currentTrainerId: 'oak',
      currentTrainerRole: 'ADMIN',
    });

    expect(await captureRepository.countActiveByTrainer('ash')).toBe(0);
  });

  it('deve lançar NotFoundError quando a captura não existir', async () => {
    await expect(
      sut.execute({
        captureId: 'inexistente',
        currentTrainerId: 'ash',
        currentTrainerRole: 'TRAINER',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('deve lançar NotFoundError quando o Pokémon já tiver sido solto', async () => {
    const capture = makeCapture({ trainerId: 'ash', active: false });
    await captureRepository.create(capture);

    await expect(
      sut.execute({
        captureId: capture.id,
        currentTrainerId: 'ash',
        currentTrainerRole: 'TRAINER',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
