import { randomUUID } from 'node:crypto';
import { JwtPayload, SignOptions, sign, verify } from 'jsonwebtoken';
import { ROLES, Role } from '@domain/entities/trainer.entity';
import {
  AccessTokenPayload,
  DecodedAccessToken,
  GeneratedRefreshToken,
  ITokenProvider,
} from '@domain/providers/token.provider';
import { UnauthorizedError } from '@domain/errors/domain.errors';

interface JwtTokenProviderConfig {
  secret: string;
  expiresIn: string;
  refreshTokenExpiresInDays: number;
}

const ALGORITHM = 'HS256';

export class JwtTokenProvider implements ITokenProvider {
  constructor(private config: JwtTokenProviderConfig) {}

  generateAccessToken({ sub, role }: AccessTokenPayload): string {
    return sign({ role }, this.config.secret, {
      subject: sub,
      algorithm: ALGORITHM,
      expiresIn: this.config.expiresIn as SignOptions['expiresIn'],
    });
  }

  verifyAccessToken(token: string): DecodedAccessToken {
    let decoded: string | JwtPayload;

    try {
      // Fixa o algoritmo: rejeita tokens "alg: none" ou com outro algoritmo
      decoded = verify(token, this.config.secret, { algorithms: [ALGORITHM] });
    } catch {
      throw new UnauthorizedError('Token JWT inválido ou expirado.');
    }

    if (
      typeof decoded === 'string' ||
      !decoded.sub ||
      !decoded.exp ||
      !ROLES.includes(decoded.role)
    ) {
      throw new UnauthorizedError('Token JWT inválido ou expirado.');
    }

    return { sub: decoded.sub, role: decoded.role as Role, exp: decoded.exp };
  }

  generateRefreshToken(): GeneratedRefreshToken {
    const expiresAt = new Date();
    expiresAt.setDate(
      expiresAt.getDate() + this.config.refreshTokenExpiresInDays,
    );

    return { token: randomUUID(), expiresAt };
  }
}
