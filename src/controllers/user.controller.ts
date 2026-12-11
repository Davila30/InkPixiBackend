import type { Response } from 'express';
import { HttpError } from '../errors/http-error.js';
import type { AuthRequest } from '../middlewares/auth.middleware.js';
import { getMyProfile } from '../services/user.service.js';

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  if (!req.userId) {
    throw new HttpError(401, 'Token de autenticación no válido');
  }
  res.status(200).json(await getMyProfile(req.userId));
}
