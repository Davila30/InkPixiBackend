import { Router } from 'express';
import { getArtwork, listArtworks } from '../controllers/catalog.controller.js';
import { validateQuery } from '../middlewares/validate-query.js';
import { artworkQuerySchema } from '../schemas/catalog.schema.js';

const router = Router();

// Rutas públicas del catálogo (no necesitan token)
// Listado: primero se comprueban los parámetros con zod y luego va al controlador
router.get('/artworks', validateQuery(artworkQuerySchema), listArtworks);
// Detalle de una obra por su id
router.get('/artworks/:id', getArtwork);

export default router;
