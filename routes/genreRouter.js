import { Router } from 'express';
import GenreController from '../controllers/GenreController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';
import { validateGenre } from '../middlewares/validators.js';

const router = Router();
const controller = new GenreController();

// Públicas
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.get('/:id/movies', controller.getMovies);

// Solo administradores: autenticado && autorizado
router.post('/', authMiddleware, roleMiddleware, validateGenre, controller.create);
router.put('/:id', authMiddleware, roleMiddleware, validateGenre, controller.update);
router.delete('/:id', authMiddleware, roleMiddleware, controller.delete);

export default router;
