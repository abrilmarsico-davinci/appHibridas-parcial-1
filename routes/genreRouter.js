import { Router } from 'express';
import GenreController from '../controllers/GenreController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = Router();
const controller = new GenreController();

router.get('/', controller.getAll);
router.get('/search', controller.searchByName); // Búsqueda por nombre
router.get('/filter/active', controller.filterByActive); // Filtro por estado
router.get('/:id', controller.getById);
router.post('/', authMiddleware, controller.create);
router.put('/:id', authMiddleware, controller.update);
router.delete('/:id', authMiddleware, controller.delete);

export default router;
