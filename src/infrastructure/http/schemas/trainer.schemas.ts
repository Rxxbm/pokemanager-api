import { z } from 'zod';
import { ROLES } from '@domain/entities/trainer.entity';

const nameField = z
  .string({ required_error: 'O nome é obrigatório' })
  .trim()
  .min(3, 'O nome deve ter no mínimo 3 caracteres');

export const emailField = z
  .string({ required_error: 'O e-mail é obrigatório' })
  .trim()
  .email('Formato de e-mail inválido')
  .toLowerCase();

const cityField = z
  .string({ required_error: 'A cidade é obrigatória' })
  .trim()
  .min(2, 'A cidade deve ter no mínimo 2 caracteres');

// O bcrypt só considera os 72 primeiros bytes da senha
export const passwordField = z
  .string({ required_error: 'A senha é obrigatória' })
  .min(8, 'A senha deve ter no mínimo 8 caracteres')
  .max(72, 'A senha deve ter no máximo 72 caracteres');

// Cadastro de Treinador (usado por POST /auth/register e POST /trainers).
// Campos extras como "role" são descartados pelo Zod (anti mass assignment).
export const createTrainerSchema = z.object({
  name: nameField,
  email: emailField,
  city: cityField,
  password: passwordField,
});

export const updateTrainerSchema = z.object({
  name: nameField.optional(),
  email: emailField.optional(),
  city: cityField.optional(),
});

export const updateTrainerRoleSchema = z.object({
  role: z.enum(ROLES, {
    required_error: 'O papel (role) é obrigatório',
    invalid_type_error: 'O papel (role) deve ser uma string',
  }),
});

export const trainerIdParamsSchema = z.object({
  id: z.string().uuid('O ID do treinador deve ser um UUID válido'),
});

export type CreateTrainerBody = z.infer<typeof createTrainerSchema>;
export type UpdateTrainerBody = z.infer<typeof updateTrainerSchema>;
export type UpdateTrainerRoleBody = z.infer<typeof updateTrainerRoleSchema>;
export type TrainerIdParams = z.infer<typeof trainerIdParamsSchema>;
