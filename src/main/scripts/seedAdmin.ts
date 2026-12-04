/**
 * Cria (ou promove) a conta ADMIN inicial, necessária para usar as rotas RBAC.
 * Idempotente: pode rodar a cada deploy. Só executa se SEED_ADMIN_EMAIL e
 * SEED_ADMIN_PASSWORD estiverem definidas — sem credenciais padrão em produção.
 *
 *   dev:    npm run db:seed
 *   docker: node dist/main/scripts/seedAdmin.js
 */
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { Trainer } from '@domain/entities/trainer.entity';
import { logger } from '@infrastructure/observability/logger';
import { prisma } from '@infrastructure/database/prisma/client';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHash.provider';

const seedSchema = z.object({
  SEED_ADMIN_EMAIL: z.string().email().toLowerCase(),
  SEED_ADMIN_PASSWORD: z.string().min(8).max(72),
  SEED_ADMIN_NAME: z.string().min(3).default('Professor Carvalho'),
  SEED_ADMIN_CITY: z.string().min(2).default('Pallet Town'),
});

async function seedAdmin(): Promise<void> {
  if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD) {
    logger.info('[seed]: SEED_ADMIN_EMAIL/PASSWORD ausentes, seed ignorado.');
    return;
  }

  const seed = seedSchema.parse(process.env);
  const trainerRepository = new PrismaTrainerRepository();
  const existing = await trainerRepository.findByEmail(seed.SEED_ADMIN_EMAIL);

  if (existing) {
    if (!existing.isAdmin()) {
      await trainerRepository.updateRole(existing.id, 'ADMIN');
    }
    logger.info(`[seed]: ADMIN ${seed.SEED_ADMIN_EMAIL} já existe.`);
    return;
  }

  await trainerRepository.create(
    new Trainer({
      id: randomUUID(),
      name: seed.SEED_ADMIN_NAME,
      email: seed.SEED_ADMIN_EMAIL,
      city: seed.SEED_ADMIN_CITY,
      password: await new BcryptHashProvider().generateHash(
        seed.SEED_ADMIN_PASSWORD,
      ),
      role: 'ADMIN',
    }),
  );

  logger.info(`[seed]: ADMIN ${seed.SEED_ADMIN_EMAIL} criado com sucesso.`);
}

seedAdmin()
  .catch((error) => {
    logger.error({ err: error }, '[seed]: falha ao criar o ADMIN');
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
