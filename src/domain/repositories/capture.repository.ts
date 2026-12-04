import { Capture } from '@domain/entities/capture.entity';

export interface ICaptureRepository {
  create(capture: Capture): Promise<void>;
  findById(id: string): Promise<Capture | null>;
  countActiveByTrainer(trainerId: string): Promise<number>;
  findActiveByTrainer(trainerId: string): Promise<Capture[]>;
  /** Solta o Pokémon: sai do time ativo (active = false), mantendo o histórico. */
  release(id: string): Promise<void>;
}
