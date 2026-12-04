import { CorsOptions } from 'cors';
import { allowedOrigins } from '@infrastructure/config/env';
import { AppError } from '@domain/errors/app.error';

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Sem origin = Swagger na mesma origem, curl, apps mobile, healthchecks
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    // AppError não estende Error; o errorHandler a converte em 403
    const corsError = new AppError(
      'Origem não permitida pela política de CORS.',
      403,
    );
    return callback(corsError as unknown as Error);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};
