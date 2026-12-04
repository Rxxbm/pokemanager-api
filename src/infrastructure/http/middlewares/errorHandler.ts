import { Request, Response, NextFunction } from 'express';
import { AppError } from '@domain/errors/app.error';
import { logger } from '@infrastructure/observability/logger';

interface HttpParserError extends Error {
  type?: string;
  status?: number;
}

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  // 1. Tratamento de erros conhecidos da aplicação (AppError)
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      status: 'error',
      statusCode: error.statusCode,
      message: error.message,
      ...(error.details !== undefined && { details: error.details }),
    });
  }

  // 2. Erros do body-parser: JSON malformado (400) ou payload grande (413)
  const parserError = error as HttpParserError;

  if (parserError.type === 'entity.parse.failed') {
    return res.status(400).json({
      status: 'error',
      statusCode: 400,
      message: 'JSON inválido no corpo da requisição.',
    });
  }

  if (parserError.type === 'entity.too.large') {
    return res.status(413).json({
      status: 'error',
      statusCode: 413,
      message: 'Payload maior que o limite permitido.',
    });
  }

  // 3. Log estruturado para erros não mapeados (Crashes/Bugs de runtime)
  logger.error(
    { err: error, method: req.method, url: req.originalUrl },
    '[Uncaught Exception]',
  );

  // 4. Resposta genérica: nunca vaza stack trace para o cliente
  return res.status(500).json({
    status: 'error',
    statusCode: 500,
    message: 'Erro interno no servidor.',
  });
}
