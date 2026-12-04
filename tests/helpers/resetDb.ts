import { prisma } from '@infrastructure/database/prisma/client';

// Cada teste de integração começa com as tabelas vazias (ordem respeita as FKs)
export async function resetDatabase(): Promise<void> {
  await prisma.$transaction([
    prisma.refreshToken.deleteMany(),
    prisma.capture.deleteMany(),
    prisma.pokemon.deleteMany(),
    prisma.trainer.deleteMany(),
  ]);
}
