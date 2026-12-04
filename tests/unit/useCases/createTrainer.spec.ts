import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { ConflictError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { FakeHashProvider } from '@tests/mocks/fakeHash.provider';

describe('CreateTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: CreateTrainerUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new CreateTrainerUseCase(trainerRepository, new FakeHashProvider());
  });

  it('deve cadastrar o treinador com senha hasheada e papel TRAINER por padrão', async () => {
    const trainer = await sut.execute({
      name: 'Ash Ketchum',
      email: 'ash@palettown.com',
      city: 'Pallet Town',
      password: 'pikachuMaster123',
    });

    expect(trainer.id).toBeDefined();
    expect(trainer.password).toBe('hashed_pikachuMaster123');
    expect(trainer.password).not.toBe('pikachuMaster123');
    expect(trainer.role).toBe('TRAINER');
    expect(trainerRepository.items).toHaveLength(1);
  });

  it('deve ignorar tentativa de autocadastro como ADMIN (sempre TRAINER)', async () => {
    const input = {
      name: 'Giovanni',
      email: 'giovanni@rocket.com',
      city: 'Viridian',
      password: 'teamRocket123',
      role: 'ADMIN',
    };

    const trainer = await sut.execute(input);

    expect(trainer.role).toBe('TRAINER');
  });

  it('deve lançar ConflictError quando o e-mail já estiver em uso', async () => {
    await sut.execute({
      name: 'Gary Oak',
      email: 'gary@palettown.com',
      city: 'Pallet Town',
      password: 'blastoiseRocks123',
    });

    await expect(
      sut.execute({
        name: 'Gary Clone',
        email: 'gary@palettown.com',
        city: 'Pallet Town',
        password: 'outraSenha123',
      }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(trainerRepository.items).toHaveLength(1);
  });
});
