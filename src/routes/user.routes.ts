import { Router } from 'express';
import { getMe } from '../controllers/user.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/users/me', verifyToken, getMe);

export default router;
