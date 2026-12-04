import { RefreshTokenUseCase } from '@application/useCases/refreshToken';
import { UnauthorizedError } from '@domain/errors/domain.errors';
import { InMemoryTrainerRepository } from '@tests/mocks/inMemoryTrainer.repository';
import { InMemoryTokenRepository } from '@tests/mocks/inMemoryToken.repository';
import { FakeTokenProvider } from '@tests/mocks/fakeToken.provider';
import { makeTrainer } from '@tests/helpers/factories';

const daysFromNow = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

describe('RefreshTokenUseCase (Unit)', () => {
  let tokenRepository: InMemoryTokenRepository;
  let trainerRepository: InMemoryTrainerRepository;
  let tokenProvider: FakeTokenProvider;
  let sut: RefreshTokenUseCase;

  beforeEach(async () => {
    tokenRepository = new InMemoryTokenRepository();
    trainerRepository = new InMemoryTrainerRepository();
    tokenProvider = new FakeTokenProvider();
    sut = new RefreshTokenUseCase(
      tokenRepository,
      trainerRepository,
      tokenProvider,
    );

    await trainerRepository.create(
      makeTrainer({ id: 'lance', role: 'GYM_LEADER' }),
    );
  });

  it('deve emitir um novo par de tokens e rotacionar o refresh token', async () => {
    await tokenRepository.createRefreshToken(
      'lance',
      'valid-refresh',
      daysFromNow(7),
    );

    const response = await sut.execute({ refreshToken: 'valid-refresh' });

    expect(tokenProvider.verifyAccessToken(response.token)).toMatchObject({
      sub: 'lance',
      role: 'GYM_LEADER',
    });
    expect(response.refreshToken).not.toBe('valid-refresh');
    expect(tokenRepository.refreshTokens).toHaveLength(1);
    expect(tokenRepository.refreshTokens[0].token).toBe(response.refreshToken);
  });

  it('deve recusar o reuso de um refresh token já rotacionado', async () => {
    await tokenRepository.createRefreshToken(
      'lance',
      'valid-refresh',
      daysFromNow(7),
    );
    await sut.execute({ refreshToken: 'valid-refresh' });

    await expect(
      sut.execute({ refreshToken: 'valid-refresh' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('deve refletir no novo access token o papel atual do treinador', async () => {
    await tokenRepository.createRefreshToken('lance', 'rt', daysFromNow(7));
    await trainerRepository.updateRole('lance', 'ADMIN');

    const response = await sut.execute({ refreshToken: 'rt' });

    expect(tokenProvider.verifyAccessToken(response.token).role).toBe('ADMIN');
  });

  it('deve lançar UnauthorizedError se o refresh token não existir', async () => {
    await expect(
      sut.execute({ refreshToken: 'non-existent-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('deve lançar UnauthorizedError e expurgar a sessão quando o token estiver expirado', async () => {
    const expired = new Date(Date.now() - 1000);
    await tokenRepository.createRefreshToken('lance', 'expired', expired);

    await expect(
      sut.execute({ refreshToken: 'expired' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(tokenRepository.refreshTokens).toHaveLength(0);
  });

  it('deve aceitar um token prestes a expirar (fronteira válida)', async () => {
    const almostExpired = new Date(Date.now() + 60 * 1000);
    await tokenRepository.createRefreshToken('lance', 'rt', almostExpired);

    await expect(sut.execute({ refreshToken: 'rt' })).resolves.toHaveProperty(
      'token',
    );
  });

  it('deve lançar UnauthorizedError se o treinador do token não existir mais', async () => {
    await tokenRepository.createRefreshToken('ghost', 'rt', daysFromNow(7));

    await expect(sut.execute({ refreshToken: 'rt' })).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});
