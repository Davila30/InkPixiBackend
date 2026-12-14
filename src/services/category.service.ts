import { prisma } from '../config/prisma.js';

// Servicio de categorías: aquí se habla con la base de datos.

/** Devuelve todas las categorías ordenadas de la A a la Z (solo id y nombre) */
export async function getAllCategories() {
  return prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });
}
