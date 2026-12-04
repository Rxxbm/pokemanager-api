import { Role } from '@domain/entities/trainer.entity';

// Dados públicos que vão no payload do JWT. O payload é apenas codificado em
// Base64 (não criptografado): nunca coloque senha ou dados sensíveis aqui.
export interface AccessTokenPayload {
  sub: string;
  role: Role;
}

export interface DecodedAccessToken extends AccessTokenPayload {
  /** Expiração em segundos desde a época Unix (claim `exp`). */
  exp: number;
}

export interface GeneratedRefreshToken {
  token: string;
  expiresAt: Date;
}

export interface ITokenProvider {
  generateAccessToken(payload: AccessTokenPayload): string;
  /** Lança `UnauthorizedError` se a assinatura for inválida ou o token expirou. */
  verifyAccessToken(token: string): DecodedAccessToken;
  /** Refresh Token opaco (UUID v4), persistido no banco. */
  generateRefreshToken(): GeneratedRefreshToken;
}
