import { sign } from 'jsonwebtoken';
import { JwtTokenProvider } from '@infrastructure/providers/jwtToken.provider';
import { UnauthorizedError } from '@domain/errors/domain.errors';

const SECRET = 'chave_de_teste_unitario_com_mais_de_32_caracteres';

describe('JwtTokenProvider (Unit)', () => {
  const sut = new JwtTokenProvider({
    secret: SECRET,
    expiresIn: '15m',
    refreshTokenExpiresInDays: 7,
  });

  it('deve assinar e validar um access token com sub, role e exp', () => {
    const token = sut.generateAccessToken({ sub: 'ash', role: 'TRAINER' });
    const decoded = sut.verifyAccessToken(token);

    expect(decoded.sub).toBe('ash');
    expect(decoded.role).toBe('TRAINER');
    expect(decoded.exp - Math.floor(Date.now() / 1000)).toBeLessThanOrEqual(
      15 * 60,
    );
  });

  it('não deve colocar dados sensíveis no payload (apenas role, sub, iat e exp)', () => {
    const token = sut.generateAccessToken({ sub: 'ash', role: 'TRAINER' });
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64url').toString(),
    );

    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'role', 'sub']);
  });

  it.each([
    [
      'assinado com outro segredo',
      sign({ role: 'ADMIN' }, 'x'.repeat(40), { subject: 'ash' }),
    ],
    [
      'expirado',
      sign({ role: 'TRAINER' }, SECRET, { subject: 'ash', expiresIn: -10 }),
    ],
    [
      'com papel inválido',
      sign({ role: 'CHAMPION' }, SECRET, { subject: 'ash', expiresIn: 60 }),
    ],
    ['sem subject', sign({ role: 'TRAINER' }, SECRET, { expiresIn: 60 })],
    ['malformado', 'nao.e.jwt'],
    [
      'com alg "none"',
      `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from('{"sub":"ash","role":"ADMIN","exp":9999999999}').toString('base64url')}.`,
    ],
  ])('deve rejeitar token %s', (_label, token) => {
    expect(() => sut.verifyAccessToken(token)).toThrow(
      UnauthorizedError as never,
    );
  });

  it('deve gerar refresh tokens opacos (UUID) com expiração em dias', () => {
    const { token, expiresAt } = sut.generateRefreshToken();
    const days = (expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000);

    expect(token).toMatch(/^[0-9a-f-]{36}$/);
    expect(Math.round(days)).toBe(7);
  });
});
