import { Router } from 'express';
import { login, register } from '../controllers/auth.controller.js';
import { type AuthRequest, verifyToken } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';

const router = Router();

router.post('/auth/register', validate(registerSchema), register);
router.post('/auth/login', validate(loginSchema), login);

// Ruta protegida para verificar el middleware verifyToken
router.get('/auth/me', verifyToken, (req: AuthRequest, res) => {
  res.status(200).json({ userId: req.userId });
});

export default router;