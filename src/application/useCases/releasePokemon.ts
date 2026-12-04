import { Role } from '@domain/entities/trainer.entity';
import { ICaptureRepository } from '@domain/repositories/capture.repository';
import { ForbiddenError, NotFoundError } from '@domain/errors/domain.errors';

interface ReleasePokemonRequest {
  captureId: string;
  currentTrainerId: string;
  currentTrainerRole: Role;
}

export class ReleasePokemonUseCase {
  constructor(private captureRepository: ICaptureRepository) {}

  async execute({
    captureId,
    currentTrainerId,
    currentTrainerRole,
  }: ReleasePokemonRequest): Promise<void> {
    const capture = await this.captureRepository.findById(captureId);

    if (!capture || !capture.active) {
      throw new NotFoundError('Pokémon não encontrado no time ativo.');
    }

    // Autorização em nível de objeto (OWASP API1 - BOLA): só o dono solta o
    // Pokémon; o ADMIN é a única exceção (moderação).
    const isOwner = capture.trainerId === currentTrainerId;

    if (!isOwner && currentTrainerRole !== 'ADMIN') {
      throw new ForbiddenError(
        'Você não tem permissão para soltar Pokémons de outro treinador.',
      );
    }

    await this.captureRepository.release(captureId);
  }
}
