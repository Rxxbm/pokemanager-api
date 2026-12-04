import { randomUUID } from 'node:crypto';
import { Role, Trainer } from '@domain/entities/trainer.entity';
import { Capture, CaptureProps } from '@domain/entities/capture.entity';

export const makeTrainer = (
  overrides: Partial<{
    id: string;
    name: string;
    email: string;
    city: string;
    password: string;
    role: Role;
  }> = {},
): Trainer =>
  new Trainer({
    id: randomUUID(),
    name: 'Ash Ketchum',
    email: `ash.${randomUUID().slice(0, 8)}@kanto.com`,
    city: 'Pallet Town',
    password: 'hashed_pikachu123',
    role: 'TRAINER',
    ...overrides,
  });

export const makeCapture = (overrides: Partial<CaptureProps> = {}): Capture =>
  new Capture({
    id: randomUUID(),
    trainerId: randomUUID(),
    pokedexNumber: 25,
    name: 'pikachu',
    types: ['ELECTRIC'],
    imageUrl: null,
    stats: { hp: 35, attack: 55, defense: 40, speed: 90 },
    active: true,
    capturedAt: new Date(),
    ...overrides,
  });
