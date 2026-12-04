import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { UnauthorizedError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { InMemoryTokenRepository } from '@tests/mocks/inMemoryToken.repository';
import { FakeHashProvider } from '@tests/mocks/fakeHash.provider';
import { FakeTokenProvider } from '@tests/mocks/fakeToken.provider';
import { makeTrainer } from '@tests/helpers/factories';

describe('AuthenticateTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let tokenRepository: InMemoryTokenRepository;
  let tokenProvider: FakeTokenProvider;
  let sut: AuthenticateTrainerUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    tokenRepository = new InMemoryTokenRepository();
    tokenProvider = new FakeTokenProvider();
    sut = new AuthenticateTrainerUseCase(
      trainerRepository,
      new FakeHashProvider(),
      tokenProvider,
      tokenRepository,
    );

    await trainerRepository.create(
      makeTrainer({
        id: 'trainer-01',
        email: 'ash@kanto.com',
        password: 'hashed_pikachu123',
      }),
    );
  });

  it('deve autenticar e retornar access token, refresh token e o DTO sem senha', async () => {
    const result = await sut.execute({
      email: 'ash@kanto.com',
      password: 'pikachu123',
    });

    expect(tokenProvider.verifyAccessToken(result.token)).toMatchObject({
      sub: 'trainer-01',
      role: 'TRAINER',
    });
    expect(result.refreshToken).toBeDefined();
    expect(tokenRepository.refreshTokens).toHaveLength(1);
    expect(tokenRepository.refreshTokens[0].trainerId).toBe('trainer-01');
    expect(result.trainer.email).toBe('ash@kanto.com');
    expect(result.trainer).not.toHaveProperty('password');
  });

  it('deve manter apenas uma sessão ativa (novo login queima o refresh anterior)', async () => {
    const first = await sut.execute({
      email: 'ash@kanto.com',
      password: 'pikachu123',
    });
    const second = await sut.execute({
      email: 'ash@kanto.com',
      password: 'pikachu123',
    });

    expect(tokenRepository.refreshTokens).toHaveLength(1);
    expect(await tokenRepository.findRefreshToken(first.refreshToken)).toBe(
      null,
    );
    expect(
      await tokenRepository.findRefreshToken(second.refreshToken),
    ).not.toBe(null);
  });

  it('deve lançar UnauthorizedError quando o e-mail não estiver cadastrado', async () => {
    await expect(
      sut.execute({ email: 'desconhecido@kanto.com', password: 'pikachu123' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('deve lançar UnauthorizedError quando a senha estiver incorreta', async () => {
    await expect(
      sut.execute({ email: 'ash@kanto.com', password: 'senhaErrada' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(tokenRepository.refreshTokens).toHaveLength(0);
  });

  it('deve recusar contas legadas sem senha (criadas antes da Entrega 3)', async () => {
    await trainerRepository.create(
      makeTrainer({ email: 'legado@kanto.com', password: '' }),
    );

    await expect(
      sut.execute({ email: 'legado@kanto.com', password: '' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});
