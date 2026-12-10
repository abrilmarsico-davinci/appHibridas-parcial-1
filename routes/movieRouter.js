import { Router } from 'express';
import MovieController from '../controllers/MovieController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';
import { validateMovie } from '../middlewares/validators.js';

const router = Router();
const controller = new MovieController();

// Públicas
router.get('/', controller.getAll);
router.get('/:id', controller.getById);

// Solo administradores: autenticado && autorizado
router.post('/', authMiddleware, roleMiddleware, validateMovie, controller.create);
router.put('/:id', authMiddleware, roleMiddleware, validateMovie, controller.update);
router.delete('/:id', authMiddleware, roleMiddleware, controller.delete);

export default router;
