import { CookieOptions, Request, Response } from 'express';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { RefreshTokenUseCase } from '@application/useCases/refreshToken';
import { LogoutUseCase } from '@application/useCases/logout';
import { GetCurrentTrainerUseCase } from '@application/useCases/getCurrentTrainer';
import { toTrainerDTO } from '@application/dtos/trainer.dto';
import { UnauthorizedError } from '@domain/errors/domain.errors';
import { extractBearerToken } from '../middlewares/ensureAuthenticated';

export const REFRESH_TOKEN_COOKIE = 'refreshToken';

interface AuthControllerConfig {
  refreshTokenExpiresInDays: number;
  secureCookies: boolean;
}

export class AuthController {
  constructor(
    private createTrainerUseCase: CreateTrainerUseCase,
    private authenticateTrainerUseCase: AuthenticateTrainerUseCase,
    private refreshTokenUseCase: RefreshTokenUseCase,
    private logoutUseCase: LogoutUseCase,
    private getCurrentTrainerUseCase: GetCurrentTrainerUseCase,
    private config: AuthControllerConfig,
  ) {}

  // Cookie HttpOnly: inacessível por JavaScript (protege o refresh token de XSS)
  private get cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.secureCookies,
      sameSite: 'strict',
      path: '/api/v1/auth',
      maxAge: this.config.refreshTokenExpiresInDays * 24 * 60 * 60 * 1000,
    };
  }

  // POST /auth/register
  async register(req: Request, res: Response): Promise<Response> {
    const { name, email, city, password } = req.body;

    const trainer = await this.createTrainerUseCase.execute({
      name,
      email,
      city,
      password,
    });

    return res.status(201).json({
      message: 'Treinador cadastrado com sucesso!',
      data: toTrainerDTO(trainer),
    });
  }

  // POST /auth/login
  async login(req: Request, res: Response): Promise<Response> {
    const { email, password } = req.body;

    const result = await this.authenticateTrainerUseCase.execute({
      email,
      password,
    });

    res.cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, this.cookieOptions);

    return res.status(200).json({
      message: 'Login realizado com sucesso!',
      data: { ...result, tokenType: 'Bearer' },
    });
  }

  // POST /auth/refresh-token (corpo ou cookie HttpOnly)
  async refreshToken(req: Request, res: Response): Promise<Response> {
    const refreshToken =
      req.body?.refreshToken ?? req.cookies?.[REFRESH_TOKEN_COOKIE];

    if (!refreshToken) {
      throw new UnauthorizedError('Refresh Token não fornecido.');
    }

    const result = await this.refreshTokenUseCase.execute({ refreshToken });

    res.cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, this.cookieOptions);

    return res.status(200).json({
      message: 'Tokens renovados com sucesso!',
      data: { ...result, tokenType: 'Bearer' },
    });
  }

  // POST /auth/logout (rota protegida)
  async logout(req: Request, res: Response): Promise<Response> {
    await this.logoutUseCase.execute({
      trainerId: req.user!.id,
      accessToken: extractBearerToken(req)!,
    });

    res.clearCookie(REFRESH_TOKEN_COOKIE, { path: this.cookieOptions.path });

    return res.status(200).json({ message: 'Sessão encerrada com sucesso!' });
  }

  // GET /auth/me (rota protegida)
  async me(req: Request, res: Response): Promise<Response> {
    const trainer = await this.getCurrentTrainerUseCase.execute(req.user!.id);

    return res.status(200).json({ data: trainer });
  }
}
