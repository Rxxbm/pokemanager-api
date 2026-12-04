import { compare, hash } from 'bcryptjs';
import { IHashProvider } from '@domain/providers/hash.provider';

const SALT_ROUNDS = 10;

export class BcryptHashProvider implements IHashProvider {
  async generateHash(payload: string): Promise<string> {
    return hash(payload, SALT_ROUNDS);
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return compare(payload, hashed);
  }
}
