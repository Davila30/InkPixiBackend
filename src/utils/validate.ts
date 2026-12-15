import type { ZodType } from 'zod';
import { HttpError } from '../errors/http-error.js';

/** Valida `data` con un esquema zod. Si no es válido lanza un 400 con el detalle por campo. */
export function parseOrThrow<T>(schema: ZodType<T>, data: unknown, fallbackMessage = 'Datos inválidos'): T {
  const result = schema.safeParse(data);
  if (result.success) {
    return result.data;
  }

  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  throw new HttpError(400, errors[0]?.message ?? fallbackMessage, errors);
}
