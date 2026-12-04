import { Role, Trainer } from '@domain/entities/trainer.entity';

export interface ITrainerRepository {
  create(trainer: Trainer): Promise<void>;
  /** Atualiza apenas os dados de perfil (nome, e-mail e cidade). */
  update(trainer: Trainer): Promise<void>;
  updateRole(id: string, role: Role): Promise<void>;
  findById(id: string): Promise<Trainer | null>;
  findByEmail(email: string): Promise<Trainer | null>;
  findAll(): Promise<Trainer[]>;
}
