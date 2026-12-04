import { Role, Trainer } from '@domain/entities/trainer.entity';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';

export class InMemoryTrainerRepository implements ITrainerRepository {
  public items: Trainer[] = [];

  async create(trainer: Trainer): Promise<void> {
    this.items.push(trainer);
  }

  async update(trainer: Trainer): Promise<void> {
    const index = this.items.findIndex((item) => item.id === trainer.id);
    if (index >= 0) this.items[index] = trainer;
  }

  async updateRole(id: string, role: Role): Promise<void> {
    const index = this.items.findIndex((item) => item.id === id);
    if (index >= 0) {
      this.items[index] = new Trainer({ ...this.items[index].toProps(), role });
    }
  }

  async findById(id: string): Promise<Trainer | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    return (
      this.items.find((item) => item.email === email.toLowerCase()) ?? null
    );
  }

  async findAll(): Promise<Trainer[]> {
    return [...this.items];
  }
}
