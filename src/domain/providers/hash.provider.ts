// Contrato de criptografia de senhas (DIP): os casos de uso dependem desta
// interface e não do bcrypt. Trocar por argon2 só exige outra implementação.
export interface IHashProvider {
  generateHash(payload: string): Promise<string>;
  compareHash(payload: string, hashed: string): Promise<boolean>;
}
