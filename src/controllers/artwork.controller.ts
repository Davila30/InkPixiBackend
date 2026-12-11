import type { Response } from 'express';
import { HttpError } from '../errors/http-error.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { createArtworkSchema } from '../schemas/artwork.schema.js';
import { createArtwork } from '../services/artwork.service.js';
import { parseOrThrow } from '../utils/validate.js';

/** Id del usuario del token (lo deja verifyToken) */
function getUserId(req: AuthRequest): number {
  if (!req.userId) {
    throw new HttpError(401, 'Token de autenticación no válido');
  }
  return req.userId;
}

export async function create(req: AuthRequest, res: Response): Promise<void> {
  const userId = getUserId(req);
  const input = parseOrThrow(createArtworkSchema, req.body);

  if (!req.file) {
    throw new HttpError(400, 'La imagen es obligatoria', [
      { field: 'image', message: 'La imagen es obligatoria' },
    ]);
  }

  const artwork = await createArtwork(userId, input, req.file.buffer);
  res.status(201).json(artwork);
}