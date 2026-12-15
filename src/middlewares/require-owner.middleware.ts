import type { NextFunction, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../errors/http-error.js';
import type { AuthRequest } from './auth.middleware.js';

/** Obra cargada por requireOwner, disponible para el resto de la cadena */
export interface OwnedArtwork {
  id: number;
  userId: number;
  publicId: string;
}

export interface OwnerRequest extends AuthRequest {
  artwork?: OwnedArtwork;
}

/**
 * Comprueba que la obra de :id existe y pertenece al usuario del token.
 * 400 si el id no es un entero · 404 si no existe · 403 si es de otro usuario.
 * Debe ir DESPUÉS de verifyToken.
 */
export async function requireOwner(req: OwnerRequest, _res: Response, next: NextFunction): Promise<void> {
  const rawId = String(req.params.id);
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(Number(rawId))) {
    throw new HttpError(400, 'El id de la obra debe ser un número entero');
  }

  const artwork = await prisma.image.findUnique({
    where: { id: Number(rawId) },
    select: { id: true, userId: true, publicId: true },
  });
  if (!artwork) {
    throw new HttpError(404, 'Obra no encontrada');
  }
  if (artwork.userId !== req.userId) {
    throw new HttpError(403, 'No tienes permiso para modificar esta obra');
  }

  req.artwork = artwork;
  next();
}
