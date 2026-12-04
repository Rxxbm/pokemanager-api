import { Prisma, Trainer as TrainerModel } from '@prisma/client';
import { Role, Trainer } from '@domain/entities/trainer.entity';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { ConflictError } from '@domain/errors/domain.errors';
import { prisma } from './client';

const UNIQUE_CONSTRAINT_FAILED = 'P2002';

const toEntity = (row: TrainerModel): Trainer =>
  new Trainer({
    id: row.id,
    name: row.name,
    email: row.email,
    city: row.city,
    password: row.password,
    role: row.role,
  });

const handleUniqueViolation = (error: unknown): never => {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_FAILED
  ) {
    throw new ConflictError(
      'Já existe um Treinador cadastrado com este e-mail.',
    );
  }
  throw error;
};

export class PrismaTrainerRepository implements ITrainerRepository {
  async create(trainer: Trainer): Promise<void> {
    try {
      await prisma.trainer.create({ data: trainer.toProps() });
    } catch (error) {
      handleUniqueViolation(error);
    }
  }

  async update(trainer: Trainer): Promise<void> {
    try {
      // Só dados de perfil: senha e papel têm fluxos próprios
      await prisma.trainer.update({
        where: { id: trainer.id },
        data: { name: trainer.name, email: trainer.email, city: trainer.city },
      });
    } catch (error) {
      handleUniqueViolation(error);
    }
  }

  async updateRole(id: string, role: Role): Promise<void> {
    await prisma.trainer.update({ where: { id }, data: { role } });
  }

  async findById(id: string): Promise<Trainer | null> {
    const row = await prisma.trainer.findUnique({ where: { id } });
    return row ? toEntity(row) : null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const row = await prisma.trainer.findUnique({
      where: { email: email.toLowerCase() },
    });
    return row ? toEntity(row) : null;
  }

  async findAll(): Promise<Trainer[]> {
    const rows = await prisma.trainer.findMany({
      orderBy: { createdAt: 'asc' },
    });

    return rows.map(toEntity);
  }
}
