import type { Request, Response } from 'express';
import { loginUser, registerUser } from '../services/auth.service.js';

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Error interno del servidor';

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, username, password, fullName } = req.body ?? {};

  if (!email || !username || !password) {
    res.status(400).json({ message: 'Todos los campos son obligatorios' });
    return;
  }

  try {
    const result = await registerUser({
      email,
      username,
      password,
      fullName: fullName || username,
    });
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: getErrorMessage(error) });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ message: 'Todos los campos son obligatorios' });
    return;
  }

  try {
    const result = await loginUser(email, password);
    res.status(200).json(result);
  } catch (error) {
    res.status(401).json({ message: getErrorMessage(error) });
  }
};
