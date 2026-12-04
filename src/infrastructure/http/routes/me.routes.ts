import { Router } from 'express';
import { makeMeController } from '@main/factories/makeMeController.factory';
import { ensureAuthenticated } from '@main/factories/makeEnsureAuthenticated.factory';
import { validateRequest } from '../middlewares/validateRequest';
import {
  captureIdParamsSchema,
  capturePokemonSchema,
} from '../schemas/capture.schemas';

const meRoutes = Router();
const meController = makeMeController();

// Todas as rotas "/me" exigem JWT: o treinador é sempre o dono do token
meRoutes.use(ensureAuthenticated);

meRoutes.get('/team', (req, res) => meController.team(req, res));
meRoutes.post(
  '/team/catch',
  validateRequest({ body: capturePokemonSchema }),
  (req, res) => meController.catch(req, res),
);
meRoutes.delete(
  '/team/:captureId',
  validateRequest({ params: captureIdParamsSchema }),
  (req, res) => meController.release(req, res),
);

export { meRoutes };
