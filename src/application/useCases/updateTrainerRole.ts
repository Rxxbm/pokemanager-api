import { Role, Trainer } from '@domain/entities/trainer.entity';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { ForbiddenError, NotFoundError } from '@domain/errors/domain.errors';
import { TrainerDTO, toTrainerDTO } from '@application/dtos/trainer.dto';

interface UpdateTrainerRoleRequest {
  trainerId: string;
  role: Role;
  /** Papel de quem está executando a ação (extraído do JWT). */
  actorRole: Role;
}

export class UpdateTrainerRoleUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute({
    trainerId,
    role,
    actorRole,
  }: UpdateTrainerRoleRequest): Promise<TrainerDTO> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    // Evita escalonamento de privilégio: apenas um ADMIN concede ou retira o
    // papel ADMIN. O GYM_LEADER gerencia somente TRAINER <-> GYM_LEADER.
    if (actorRole !== 'ADMIN' && (role === 'ADMIN' || trainer.isAdmin())) {
      throw new ForbiddenError(
        'Apenas um ADMIN pode conceder ou revogar o papel ADMIN.',
      );
    }

    await this.trainerRepository.updateRole(trainerId, role);

    return toTrainerDTO(new Trainer({ ...trainer.toProps(), role }));
  }
}
