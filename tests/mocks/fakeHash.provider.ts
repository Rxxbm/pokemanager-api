import { IHashProvider } from '@domain/providers/hash.provider';

// Hash determinístico e instantâneo (evita o custo de CPU do bcrypt nos testes)
export class FakeHashProvider implements IHashProvider {
  async generateHash(payload: string): Promise<string> {
    return `hashed_${payload}`;
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return `hashed_${payload}` === hashed;
  }
}
