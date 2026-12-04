import { Router } from 'express';
import { makeTrainerController } from '@main/factories/makeTrainerController.factory';
import { makeCaptureController } from '@main/factories/makeCaptureController.factory';
import { ensureAuthenticated } from '@main/factories/makeEnsureAuthenticated.factory';
import { validateRequest } from '../middlewares/validateRequest';
import { ensureOwnerOrRole, ensureRole } from '../middlewares/ensureRole';
import {
  createTrainerSchema,
  trainerIdParamsSchema,
  updateTrainerRoleSchema,
  updateTrainerSchema,
} from '../schemas/trainer.schemas';
import {
  capturePokemonSchema,
  trainerCaptureParamsSchema,
} from '../schemas/capture.schemas';

const trainerRoutes = Router();
const trainerController = makeTrainerController();
const captureController = makeCaptureController();

// Listagem expõe e-mails: restrita a GYM_LEADER / ADMIN
trainerRoutes.get(
  '/',
  ensureAuthenticated,
  ensureRole(['GYM_LEADER', 'ADMIN']),
  (req, res) => trainerController.list(req, res),
);
trainerRoutes.get(
  '/:id',
  ensureAuthenticated,
  validateRequest({ params: trainerIdParamsSchema }),
  (req, res) => trainerController.getById(req, res),
);
// Equivalente ao POST /auth/register (mantido por compatibilidade)
trainerRoutes.post(
  '/',
  validateRequest({ body: createTrainerSchema }),
  (req, res) => trainerController.create(req, res),
);
trainerRoutes.put(
  '/:id',
  ensureAuthenticated,
  validateRequest({ params: trainerIdParamsSchema, body: updateTrainerSchema }),
  ensureOwnerOrRole('id', ['ADMIN']),
  (req, res) => trainerController.update(req, res),
);

// RBAC: alteração de perfil de acesso apenas por GYM_LEADER / ADMIN
trainerRoutes.patch(
  '/:id/role',
  ensureAuthenticated,
  ensureRole(['GYM_LEADER', 'ADMIN']),
  validateRequest({
    params: trainerIdParamsSchema,
    body: updateTrainerRoleSchema,
  }),
  (req, res) => trainerController.updateRole(req, res),
);

// Captura de Pokémons (integração com a PokéAPI) e time do treinador
trainerRoutes.post(
  '/:trainerId/captures',
  ensureAuthenticated,
  validateRequest({
    params: trainerCaptureParamsSchema,
    body: capturePokemonSchema,
  }),
  ensureOwnerOrRole('trainerId', ['ADMIN']),
  (req, res) => captureController.capture(req, res),
);
trainerRoutes.get(
  '/:trainerId/team',
  validateRequest({ params: trainerCaptureParamsSchema }),
  (req, res) => captureController.team(req, res),
);

export { trainerRoutes };
