import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

export interface AppError extends Error {
  statusCode?: number;
  status?: number;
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
    res.status(statusCode).json({
      message: err.message || 'Petición incorrecta',
    });
    return;
  }

  res.status(statusCode).json({
    message: env.isProduction
      ? 'Error interno del servidor'
      : err.message || 'Error interno del servidor',
  });
}