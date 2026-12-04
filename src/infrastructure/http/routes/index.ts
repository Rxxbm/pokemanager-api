import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { meRoutes } from './me.routes';
import { pokemonRoutes } from './pokemon.routes';
import { trainerRoutes } from './trainer.routes';
import { pokedexRoutes } from './pokedex.routes';

// Roteador principal, montado em /api/v1 pelo app.ts
const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/me', meRoutes);
routes.use('/pokemons', pokemonRoutes);
routes.use('/trainers', trainerRoutes);
routes.use('/pokedex', pokedexRoutes);

export { routes };
