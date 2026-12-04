import { Request, Response } from 'express';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { UpdateTrainerUseCase } from '@application/useCases/updateTrainer';
import { GetTrainerByIdUseCase } from '@application/useCases/getTrainerById';
import { ListTrainersUseCase } from '@application/useCases/listTrainers';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { toTrainerDTO } from '@application/dtos/trainer.dto';

// O DTO serializa campo a campo: o hash da senha nunca sai na resposta
const formatTrainer = toTrainerDTO;

export class TrainerController {
  constructor(
    private listTrainersUseCase: ListTrainersUseCase,
    private getTrainerByIdUseCase: GetTrainerByIdUseCase,
    private createTrainerUseCase: CreateTrainerUseCase,
    private updateTrainerUseCase: UpdateTrainerUseCase,
    private updateTrainerRoleUseCase: UpdateTrainerRoleUseCase,
  ) {}

  async list(req: Request, res: Response): Promise<Response> {
    const trainers = await this.listTrainersUseCase.execute();

    return res.status(200).json({ data: trainers.map(formatTrainer) });
  }

  async getById(req: Request, res: Response): Promise<Response> {
    const id = String(req.params.id);
    const trainer = await this.getTrainerByIdUseCase.execute(id);

    return res.status(200).json({ data: formatTrainer(trainer) });
  }

  async create(req: Request, res: Response): Promise<Response> {
    const { name, email, city, password } = req.body;

    const trainer = await this.createTrainerUseCase.execute({
      name,
      email,
      city,
      password,
    });

    return res.status(201).json({
      message: 'Treinador cadastrado com sucesso!',
      data: formatTrainer(trainer),
    });
  }

  async update(req: Request, res: Response): Promise<Response> {
    const id = String(req.params.id);
    const { name, email, city } = req.body;

    const trainer = await this.updateTrainerUseCase.execute(id, {
      name,
      email,
      city,
    });

    return res.status(200).json({
      message: 'Treinador atualizado com sucesso!',
      data: formatTrainer(trainer),
    });
  }

  // PATCH /trainers/:id/role (RBAC: GYM_LEADER / ADMIN)
  async updateRole(req: Request, res: Response): Promise<Response> {
    const trainer = await this.updateTrainerRoleUseCase.execute({
      trainerId: String(req.params.id),
      role: req.body.role,
      actorRole: req.user!.role,
    });

    return res.status(200).json({
      message: 'Papel do Treinador atualizado com sucesso!',
      data: trainer,
    });
  }
}
