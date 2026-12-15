import { Router } from 'express';
import { getCategories } from '../controllers/category.controller.js';

const router = Router();

// Ruta de categorías. Público: no necesita token
router.get('/categories', getCategories);

export default router;
