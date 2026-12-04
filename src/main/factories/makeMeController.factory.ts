import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerTeam';
import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';
import { MeController } from '@infrastructure/http/controllers/me.controller';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { PrismaCaptureRepository } from '@infrastructure/database/prisma/prismaCapture.repository';
import { pokeApiGateway } from './makeProviders.factory';

const trainerRepository = new PrismaTrainerRepository();
const captureRepository = new PrismaCaptureRepository();

export function makeMeController(): MeController {
  const capturePokemonUseCase = new CapturePokemonUseCase(
    trainerRepository,
    captureRepository,
    pokeApiGateway,
  );
  const getTrainerTeamUseCase = new GetTrainerTeamUseCase(
    trainerRepository,
    captureRepository,
  );
  const releasePokemonUseCase = new ReleasePokemonUseCase(captureRepository);

  return new MeController(
    capturePokemonUseCase,
    getTrainerTeamUseCase,
    releasePokemonUseCase,
  );
}
