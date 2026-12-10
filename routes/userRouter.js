import { Router } from 'express';
import UserController from '../controllers/UserController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';
import { validateUser } from '../middlewares/validators.js';

const router = Router();
const controller = new UserController();

// Todas las rutas de usuarios son solo para administradores
router.get('/', authMiddleware, roleMiddleware, controller.getAll);
router.get('/:id', authMiddleware, roleMiddleware, controller.getById);
router.post('/', authMiddleware, roleMiddleware, validateUser(), controller.create);
router.put('/:id', authMiddleware, roleMiddleware, validateUser(true), controller.update);
router.delete('/:id', authMiddleware, roleMiddleware, controller.delete);

export default router;
