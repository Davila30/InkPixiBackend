import type { Request, Response } from 'express';
import { HttpError } from '../errors/http-error.js';
import type { ArtworkQuery } from '../schemas/catalog.schema.js';
import { getArtworkById, getArtworks } from '../services/catalog.service.js';

// Controlador del catálogo: lee la petición, llama al servicio y responde con JSON.

/** GET /api/artworks: validateQuery ya dejó los parámetros limpios en res.locals.query */
export async function listArtworks(_req: Request, res: Response): Promise<void> {
  const query = res.locals.query as ArtworkQuery;
  const result = await getArtworks(query);
  res.status(200).json(result);
}

/** GET /api/artworks/:id */
export async function getArtwork(req: Request, res: Response): Promise<void> {
  // El id tiene que ser un número entero (igual que en requireOwner)
  const rawId = String(req.params.id);
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(Number(rawId))) {
    throw new HttpError(400, 'El id de la obra debe ser un número entero');
  }

  // Si la obra no existe, el servicio lanza un 404
  const artwork = await getArtworkById(Number(rawId));
  res.status(200).json(artwork);
}
