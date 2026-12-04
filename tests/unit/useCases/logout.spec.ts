import { LogoutUseCase } from '@application/useCases/logout';
import { InMemoryTokenRepository } from '@tests/mocks/inMemoryToken.repository';
import {
  FAKE_ACCESS_TOKEN_TTL,
  FakeTokenProvider,
} from '@tests/mocks/fakeToken.provider';

describe('LogoutUseCase (Unit)', () => {
  it('deve colocar o access token na blacklist pelo tempo restante e encerrar a sessão', async () => {
    // Arrange
    const tokenRepository = new InMemoryTokenRepository();
    const tokenProvider = new FakeTokenProvider();
    const sut = new LogoutUseCase(tokenRepository, tokenProvider);
    const accessToken = tokenProvider.generateAccessToken({
      sub: 'ash',
      role: 'TRAINER',
    });
    await tokenRepository.createRefreshToken('ash', 'rt', new Date());

    // Act
    await sut.execute({ trainerId: 'ash', accessToken });

    // Assert
    expect(await tokenRepository.isTokenInvalidated(accessToken)).toBe(true);
    const ttl = tokenRepository.blacklist.get(accessToken)!;
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(FAKE_ACCESS_TOKEN_TTL);
    expect(tokenRepository.refreshTokens).toHaveLength(0);
  });
});
