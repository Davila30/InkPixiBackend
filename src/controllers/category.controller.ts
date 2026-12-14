import type { Request, Response } from 'express';
import { getAllCategories } from '../services/category.service.js';

// Controlador de categorías: recibe la petición, pide los datos al servicio y responde.

/** GET /api/categories: responde 200 con la lista de categorías */
export async function getCategories(_req: Request, res: Response): Promise<void> {
  const categories = await getAllCategories();
  res.status(200).json(categories);
}
