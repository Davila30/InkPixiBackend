import type { Request, Response } from 'express';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import {
  AuthConflictError,
  AuthUnauthorizedError,
  loginUser,
  registerUser,
} from '../services/auth.service.js';

export const register = async (req: Request, res: Response): Promise<void> => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    res.status(400).json({
      message: firstIssue ? firstIssue.message : 'Datos de registro inválidos',
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const result = await registerUser(parsed.data);
    res.status(201).json(result);
  } catch (error) {
    if (error instanceof AuthConflictError) {
      res.status(409).json({ message: error.message });
      return;
    }
    console.error('Error en register:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    res.status(400).json({
      message: firstIssue ? firstIssue.message : 'Datos de inicio de sesión inválidos',
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const result = await loginUser(parsed.data);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof AuthUnauthorizedError) {
      res.status(401).json({ message: error.message });
      return;
    }
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};