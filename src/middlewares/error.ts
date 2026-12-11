import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

export interface AppError extends Error {
  statusCode?: number;
  status?: number;
  type?: string;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || err.status || 500;

  console.error(`[Error ${statusCode}]:`, err);

   if (statusCode >= 400 && statusCode < 500) {
    // express.json() lanza este tipo de error cuando el cuerpo no es un JSON válido
    const message =
      err.type === 'entity.parse.failed'
        ? 'El cuerpo de la petición no es un JSON válido'
        : err.message || 'Petición incorrecta';
    res.status(statusCode).json({ message });
    return;
  }

  res.status(statusCode).json({
    message: env.isProduction
      ? 'Error interno del servidor'
      : err.message || 'Error interno del servidor',
  });
}