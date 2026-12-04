import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerTeam';
import { CaptureController } from '@infrastructure/http/controllers/capture.controller';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { PrismaCaptureRepository } from '@infrastructure/database/prisma/prismaCapture.repository';
import { pokeApiGateway } from './makeProviders.factory';

const trainerRepository = new PrismaTrainerRepository();
const captureRepository = new PrismaCaptureRepository();

export function makeCaptureController(): CaptureController {
  const capturePokemonUseCase = new CapturePokemonUseCase(
    trainerRepository,
    captureRepository,
    pokeApiGateway,
  );
  const getTrainerTeamUseCase = new GetTrainerTeamUseCase(
    trainerRepository,
    captureRepository,
  );

  return new CaptureController(capturePokemonUseCase, getTrainerTeamUseCase);
}
