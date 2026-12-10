import { Router } from 'express';
import MovieController from '../controllers/MovieController.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = Router();
const controller = new MovieController();

router.get('/', controller.getAll);
router.get('/search', controller.searchByTitle); // Búsqueda por título
router.get('/filter/year', controller.filterByYear); // Filtro por año
router.get('/filter/genre', controller.filterByGenre); // Filtro por género
router.get('/:id', controller.getById);
router.post('/', authMiddleware, controller.create);
router.put('/:id', authMiddleware, controller.update);
router.delete('/:id', authMiddleware, controller.delete);

export default router;
