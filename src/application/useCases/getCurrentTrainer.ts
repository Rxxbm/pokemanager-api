import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { NotFoundError } from '@domain/errors/domain.errors';
import { TrainerDTO, toTrainerDTO } from '@application/dtos/trainer.dto';

export class GetCurrentTrainerUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(trainerId: string): Promise<TrainerDTO> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    return toTrainerDTO(trainer);
  }
}
