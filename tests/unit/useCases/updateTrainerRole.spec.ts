import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { ForbiddenError, NotFoundError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { makeTrainer } from '@tests/helpers/factories';

describe('UpdateTrainerRoleUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: UpdateTrainerRoleUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new UpdateTrainerRoleUseCase(trainerRepository);
    await trainerRepository.create(makeTrainer({ id: 'ash' }));
    await trainerRepository.create(makeTrainer({ id: 'oak', role: 'ADMIN' }));
  });

  it('deve permitir que um GYM_LEADER promova um TRAINER a GYM_LEADER', async () => {
    const result = await sut.execute({
      trainerId: 'ash',
      role: 'GYM_LEADER',
      actorRole: 'GYM_LEADER',
    });

    expect(result.role).toBe('GYM_LEADER');
    expect(result).not.toHaveProperty('password');
    expect((await trainerRepository.findById('ash'))!.role).toBe('GYM_LEADER');
  });

  it('deve permitir que um ADMIN conceda o papel ADMIN', async () => {
    const result = await sut.execute({
      trainerId: 'ash',
      role: 'ADMIN',
      actorRole: 'ADMIN',
    });

    expect(result.role).toBe('ADMIN');
  });

  it('deve impedir que um GYM_LEADER conceda o papel ADMIN (escalonamento de privilégio)', async () => {
    await expect(
      sut.execute({ trainerId: 'ash', role: 'ADMIN', actorRole: 'GYM_LEADER' }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect((await trainerRepository.findById('ash'))!.role).toBe('TRAINER');
  });

  it('deve impedir que um GYM_LEADER rebaixe um ADMIN', async () => {
    await expect(
      sut.execute({
        trainerId: 'oak',
        role: 'TRAINER',
        actorRole: 'GYM_LEADER',
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('deve lançar NotFoundError quando o treinador não existir', async () => {
    await expect(
      sut.execute({ trainerId: 'ghost', role: 'TRAINER', actorRole: 'ADMIN' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
