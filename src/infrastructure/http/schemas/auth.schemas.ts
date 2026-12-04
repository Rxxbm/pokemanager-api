import { z } from 'zod';
import { emailField } from './trainer.schemas';

export { createTrainerSchema as registerSchema } from './trainer.schemas';

export const loginSchema = z.object({
  email: emailField,
  password: z
    .string({ required_error: 'A senha é obrigatória' })
    .min(1, 'A senha é obrigatória')
    .max(72, 'A senha deve ter no máximo 72 caracteres'),
});

// O Refresh Token pode vir no corpo ou no cookie HttpOnly "refreshToken"
export const refreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .uuid('O refreshToken deve ser um UUID válido')
    .optional(),
});

export type LoginBody = z.infer<typeof loginSchema>;
export type RefreshTokenBody = z.infer<typeof refreshTokenSchema>;
