import type { Request, Response } from 'express';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js';

import {
  AuthConflictError,
  AuthUnauthorizedError,
  loginUser,
  registerUser,
} from '../services/auth.service.js';

// req.body ya llega validado y limpio desde el middleware validate()
export const register = async (req: Request, res: Response): Promise<void> => {

  try {
    const result = await registerUser(req.body as RegisterInput);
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

  try {
    const result = await loginUser(req.body as LoginInput);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof AuthUnauthorizedError) {
      res.status(401).json({ message: error.message });
      return;
    }
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}