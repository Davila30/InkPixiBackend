import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('FATAL: JWT_SECRET no está definido en las variables de entorno.');
}

export interface AuthenticatedRequest extends Request {
  userId?: number;
}

export const verifyToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token de autenticación no proporcionado' });
    return;
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    res.status(401).json({ message: 'Token de autenticación vacío' });
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as { userId?: number };

    if (!decoded.userId) {
      res.status(401).json({ message: 'Token inválido' });
      return;
    }

    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ message: 'Token inválido o caducado' });
  }
};