import { Request, Response } from 'express';
import { MAX_TEAM_SIZE } from '@domain/entities/capture.entity';
import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerTeam';
import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';
import { formatCapture } from './capture.controller';

// Rotas "/me": o ID do treinador vem SEMPRE do JWT (req.user), nunca do cliente
export class MeController {
  constructor(
    private capturePokemonUseCase: CapturePokemonUseCase,
    private getTrainerTeamUseCase: GetTrainerTeamUseCase,
    private releasePokemonUseCase: ReleasePokemonUseCase,
  ) {}

  // GET /me/team
  async team(req: Request, res: Response): Promise<Response> {
    const trainerId = req.user!.id;
    const team = await this.getTrainerTeamUseCase.execute(trainerId);

    return res.status(200).json({
      data: {
        trainerId,
        size: team.length,
        maxSize: MAX_TEAM_SIZE,
        pokemons: team.map(formatCapture),
      },
    });
  }

  // POST /me/team/catch
  async catch(req: Request, res: Response): Promise<Response> {
    const { pokemonName } = req.body;

    const capture = await this.capturePokemonUseCase.execute({
      trainerId: req.user!.id,
      pokemonName,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: formatCapture(capture),
    });
  }

  // DELETE /me/team/:captureId
  async release(req: Request, res: Response): Promise<Response> {
    await this.releasePokemonUseCase.execute({
      captureId: String(req.params.captureId),
      currentTrainerId: req.user!.id,
      currentTrainerRole: req.user!.role,
    });

    return res.status(204).send();
  }
}
