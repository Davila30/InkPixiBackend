import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { parseOrThrow } from '../utils/validate.js';

// Igual que validate.ts pero para los parámetros de la URL (req.query).
// En Express 5 no se puede cambiar req.query, así que los datos ya convertidos
// (números, valores por defecto) se guardan en res.locals.query para el controlador.
// Si algo está mal, parseOrThrow lanza un 400 con { status, message, errors }.
export const validateQuery =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    res.locals.query = parseOrThrow(schema, req.query, 'Parámetros de búsqueda no válidos');
    next();
  };
