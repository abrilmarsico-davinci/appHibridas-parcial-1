import { Router } from 'express';
import AuthController from '../controllers/AuthController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { validateRegister, validateLogin } from '../middlewares/validators.js';

const router = Router();
const controller = new AuthController();

router.post('/register', validateRegister, controller.register);
router.post('/login', validateLogin, controller.login);
router.get('/me', authMiddleware, controller.me);

export default router;
