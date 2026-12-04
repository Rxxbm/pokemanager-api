import { Role, Trainer } from '@domain/entities/trainer.entity';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { AppError } from '@domain/errors/app.error';
import { postgresPool } from './connection';

interface TrainerRow {
  id: string;
  name: string;
  email: string;
  city: string;
  password: string;
  role: Role;
}

const UNIQUE_VIOLATION = '23505';
const COLUMNS = 'id, name, email, city, password, role';

const toEntity = (row: TrainerRow): Trainer => new Trainer({ ...row });

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (error as { code?: string }).code === UNIQUE_VIOLATION;

export class PgTrainerRepository implements ITrainerRepository {
  async create(trainer: Trainer): Promise<void> {
    const query = `
      INSERT INTO trainers (id, name, email, city, password, role)
      VALUES ($1, $2, $3, $4, $5, $6)
    `;

    try {
      await postgresPool.query(query, [
        trainer.id,
        trainer.name,
        trainer.email,
        trainer.city,
        trainer.password,
        trainer.role,
      ]);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AppError(
          'Já existe um Treinador cadastrado com este e-mail.',
          409,
        );
      }
      throw error;
    }
  }

  async update(trainer: Trainer): Promise<void> {
    const query = `
      UPDATE trainers
      SET name = $2, email = $3, city = $4
      WHERE id = $1
    `;

    try {
      await postgresPool.query(query, [
        trainer.id,
        trainer.name,
        trainer.email,
        trainer.city,
      ]);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AppError(
          'Já existe um Treinador cadastrado com este e-mail.',
          409,
        );
      }
      throw error;
    }
  }

  async updateRole(id: string, role: Role): Promise<void> {
    await postgresPool.query('UPDATE trainers SET role = $2 WHERE id = $1', [
      id,
      role,
    ]);
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    const result = await postgresPool.query<TrainerRow>(
      `SELECT ${COLUMNS} FROM trainers WHERE email = $1`,
      [email.toLowerCase()],
    );

    if (result.rows.length === 0) return null;
    return toEntity(result.rows[0]);
  }

  async findById(id: string): Promise<Trainer | null> {
    const result = await postgresPool.query<TrainerRow>(
      `SELECT ${COLUMNS} FROM trainers WHERE id = $1`,
      [id],
    );

    if (result.rows.length === 0) return null;
    return toEntity(result.rows[0]);
  }

  async findAll(): Promise<Trainer[]> {
    const result = await postgresPool.query<TrainerRow>(
      `SELECT ${COLUMNS} FROM trainers ORDER BY created_at`,
    );

    return result.rows.map(toEntity);
  }
}
