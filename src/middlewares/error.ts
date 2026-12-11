import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import type { FieldError } from '../errors/http-error.js';

export interface AppError extends Error {
  statusCode?: number;
  status?: number;
  type?: string;
  errors?: FieldError[];
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || err.status || 500;

  // Los errores del cliente (4xx) son normales; solo se registran los fallos del servidor
  if (statusCode >= 500) {
    console.error(`[Error ${statusCode}]:`, err);
  }

  if (statusCode >= 400 && statusCode < 500) {
    const message =
      err.type === 'entity.parse.failed'
        ? 'El cuerpo de la petición no es un JSON válido'
        : err.message || 'Petición incorrecta';

    res.status(statusCode).json({
      status: statusCode,
      message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  res.status(statusCode).json({
    status: statusCode,
    message: env.isProduction && statusCode === 500
      ? 'Error interno del servidor'
      : err.message || 'Error interno del servidor',
  });
}