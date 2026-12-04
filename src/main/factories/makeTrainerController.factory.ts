import { ListTrainersUseCase } from '@application/useCases/listTrainers';
import { GetTrainerByIdUseCase } from '@application/useCases/getTrainerById';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { UpdateTrainerUseCase } from '@application/useCases/updateTrainer';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { TrainerController } from '@infrastructure/http/controllers/trainer.controller';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { hashProvider } from './makeProviders.factory';

const trainerRepository = new PrismaTrainerRepository();

export function makeTrainerController(): TrainerController {
  const listTrainersUseCase = new ListTrainersUseCase(trainerRepository);
  const getTrainerByIdUseCase = new GetTrainerByIdUseCase(trainerRepository);
  const createTrainerUseCase = new CreateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );
  const updateTrainerUseCase = new UpdateTrainerUseCase(trainerRepository);
  const updateTrainerRoleUseCase = new UpdateTrainerRoleUseCase(
    trainerRepository,
  );

  return new TrainerController(
    listTrainersUseCase,
    getTrainerByIdUseCase,
    createTrainerUseCase,
    updateTrainerUseCase,
    updateTrainerRoleUseCase,
  );
}
