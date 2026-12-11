import type { Response } from 'express';
import { HttpError } from '../errors/http-error.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import type { OwnerRequest } from '../middlewares/require-owner.middleware.js';
import { createArtworkSchema, updateArtworkSchema } from '../schemas/artwork.schema.js';
import { createArtwork, deleteArtwork, updateArtwork } from '../services/artwork.service.js';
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

/** requireOwner ya comprobó la obra y la dejó en req.artwork */
function getOwnedArtwork(req: OwnerRequest) {
  if (!req.artwork) {
    throw new HttpError(500, 'Error interno del servidor');
  }
  return req.artwork;
}

export async function update(req: OwnerRequest, res: Response): Promise<void> {
  const artwork = getOwnedArtwork(req);
  const input = parseOrThrow(updateArtworkSchema, req.body);
  const updated = await updateArtwork(artwork.id, artwork.publicId, input, req.file?.buffer);
  res.status(200).json(updated);
}

export async function remove(req: OwnerRequest, res: Response): Promise<void> {
  const artwork = getOwnedArtwork(req);
  await deleteArtwork(artwork.id, artwork.publicId);
  res.status(204).send();
}
