import { Router } from 'express';
import { create, remove, update } from '../controllers/artwork.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { requireOwner } from '../middlewares/require-owner.middleware.js';
import { uploadImageField } from '../middlewares/upload.middleware.js';

const router = Router();

// multipart/form-data: campos de texto + archivo en el campo "image"
router.post('/artworks', verifyToken, uploadImageField, create);
// Orden: token → dueño → archivo (opcional) → validación en el controlador
router.put('/artworks/:id', verifyToken, requireOwner, uploadImageField, update);
router.delete('/artworks/:id', verifyToken, requireOwner, remove);

export default router;
