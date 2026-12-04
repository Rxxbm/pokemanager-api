import { Role, Trainer } from '@domain/entities/trainer.entity';

// DTO público do Treinador: serialização explícita, campo a campo, para que o
// hash da senha (e qualquer campo sensível futuro) nunca vaze no JSON.
export interface TrainerDTO {
  id: string;
  name: string;
  email: string;
  city: string;
  role: Role;
}

export const toTrainerDTO = (trainer: Trainer): TrainerDTO => ({
  id: trainer.id,
  name: trainer.name,
  email: trainer.email,
  city: trainer.city,
  role: trainer.role,
});
