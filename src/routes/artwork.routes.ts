import { Router } from 'express';
import { create } from '../controllers/artwork.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { uploadImageField } from '../middlewares/upload.middleware.js';

const router = Router();

// multipart/form-data: campos de texto + archivo en el campo "image"
router.post('/artworks', verifyToken, uploadImageField, create);

export default router;
