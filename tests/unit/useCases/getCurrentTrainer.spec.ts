import { GetCurrentTrainerUseCase } from '@application/useCases/getCurrentTrainer';
import { NotFoundError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { makeTrainer } from '@tests/helpers/factories';

describe('GetCurrentTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: GetCurrentTrainerUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new GetCurrentTrainerUseCase(trainerRepository);
  });

  it('deve retornar os dados públicos do treinador sem expor a senha', async () => {
    await trainerRepository.create(
      makeTrainer({ id: 'may', email: 'may@hoenn.com' }),
    );

    const profile = await sut.execute('may');

    expect(profile).toEqual({
      id: 'may',
      name: 'Ash Ketchum',
      email: 'may@hoenn.com',
      city: 'Pallet Town',
      role: 'TRAINER',
    });
    expect(profile).not.toHaveProperty('password');
  });

  it('deve lançar NotFoundError se o treinador não existir', async () => {
    await expect(sut.execute('id-inexistente')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
