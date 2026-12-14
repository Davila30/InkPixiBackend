import type { Request, Response } from 'express';
import type { ArtworkQuery } from '../schemas/catalog.schema.js';
import { getArtworks } from '../services/catalog.service.js';

/** GET /api/artworks: validateQuery ya dejó los parámetros limpios en res.locals.query */
export async function listArtworks(_req: Request, res: Response): Promise<void> {
  const query = res.locals.query as ArtworkQuery;
  const result = await getArtworks(query);
  res.status(200).json(result);
}
