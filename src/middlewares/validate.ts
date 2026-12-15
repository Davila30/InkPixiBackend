import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';

// Valida req.body con un esquema de zod. Si es válido, sustituye req.body por los datos
// ya limpios (trim, minúsculas, valores por defecto). Si no, responde 400 con
// { message, errors: [{ field, message }] }.
export const validate =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      const issues = result.error.issues;
      res.status(400).json({
        message: issues[0]?.message ?? 'Datos inválidos',
        errors: issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    req.body = result.data;
    next();
  };