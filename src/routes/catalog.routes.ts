import { Router } from 'express';
import { listArtworks } from '../controllers/catalog.controller.js';
import { validateQuery } from '../middlewares/validate-query.js';
import { artworkQuerySchema } from '../schemas/catalog.schema.js';

const router = Router();

// Rutas públicas del catálogo (no necesitan token)
router.get('/artworks', validateQuery(artworkQuerySchema), listArtworks);

export default router;
