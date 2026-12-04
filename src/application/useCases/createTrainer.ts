import { randomUUID } from 'node:crypto';
import { Trainer } from '@domain/entities/trainer.entity';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { IHashProvider } from '@domain/providers/hash.provider';
import { ConflictError } from '@domain/errors/domain.errors';

interface CreateTrainerDTO {
  name: string;
  email: string;
  city: string;
  password: string;
}

export class CreateTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
  ) {}

  async execute(data: CreateTrainerDTO): Promise<Trainer> {
    const alreadyExists = await this.trainerRepository.findByEmail(data.email);

    if (alreadyExists) {
      throw new ConflictError(
        'Já existe um Treinador cadastrado com este e-mail.',
      );
    }

    // Segurança: a senha é criptografada antes de instanciar o domínio
    const hashedPassword = await this.hashProvider.generateHash(data.password);

    const trainer = new Trainer({
      id: randomUUID(),
      name: data.name,
      email: data.email,
      city: data.city,
      password: hashedPassword,
      // Autocadastro sempre recebe o papel de menor privilégio, ignorando
      // qualquer tentativa do cliente de enviar "role" no corpo.
      role: 'TRAINER',
    });

    await this.trainerRepository.create(trainer);
    return trainer;
  }
}
