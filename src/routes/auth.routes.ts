import { Router } from 'express';
import { login, register } from '../controllers/auth.controller.js';
import { type AuthenticatedRequest, verifyToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/auth/register', register);
router.post('/auth/login', login);

// Ruta protegida para verificar el middleware verifyToken
router.get('/auth/me', verifyToken, (req: AuthenticatedRequest, res) => {
  res.status(200).json({ userId: req.userId });
});

export default router;