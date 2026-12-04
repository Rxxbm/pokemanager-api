import { Capture } from '@domain/entities/capture.entity';
import { ICaptureRepository } from '@domain/repositories/capture.repository';

export class InMemoryCaptureRepository implements ICaptureRepository {
  public items: Capture[] = [];

  async create(capture: Capture): Promise<void> {
    this.items.push(capture);
  }

  async findById(id: string): Promise<Capture | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async countActiveByTrainer(trainerId: string): Promise<number> {
    return (await this.findActiveByTrainer(trainerId)).length;
  }

  async findActiveByTrainer(trainerId: string): Promise<Capture[]> {
    return this.items.filter(
      (item) => item.trainerId === trainerId && item.active,
    );
  }

  async release(id: string): Promise<void> {
    const index = this.items.findIndex((item) => item.id === id);
    if (index >= 0) {
      this.items[index] = new Capture({
        ...this.items[index].toProps(),
        active: false,
      });
    }
  }
}
