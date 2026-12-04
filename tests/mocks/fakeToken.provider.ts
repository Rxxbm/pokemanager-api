import { randomUUID } from 'node:crypto';
import { ROLES, Role } from '@domain/entities/trainer.entity';
import {
  AccessTokenPayload,
  DecodedAccessToken,
  GeneratedRefreshToken,
  ITokenProvider,
} from '@domain/providers/token.provider';
import { UnauthorizedError } from '@domain/errors/domain.errors';

export const FAKE_ACCESS_TOKEN_TTL = 900;

// Stub legível: "access.<sub>.<role>.<exp>.<n>"
export class FakeTokenProvider implements ITokenProvider {
  private counter = 0;

  generateAccessToken({ sub, role }: AccessTokenPayload): string {
    const exp = Math.floor(Date.now() / 1000) + FAKE_ACCESS_TOKEN_TTL;
    this.counter += 1;
    return `access.${sub}.${role}.${exp}.${this.counter}`;
  }

  verifyAccessToken(token: string): DecodedAccessToken {
    const [prefix, sub, role, exp] = token.split('.');

    if (prefix !== 'access' || !ROLES.includes(role as Role)) {
      throw new UnauthorizedError('Token JWT inválido ou expirado.');
    }

    return { sub, role: role as Role, exp: Number(exp) };
  }

  generateRefreshToken(): GeneratedRefreshToken {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    return { token: randomUUID(), expiresAt };
  }
}
