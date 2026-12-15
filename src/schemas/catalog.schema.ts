import { z } from 'zod';

// Parámetros de GET /api/artworks. Llegan en la URL como texto,
// por eso page, limit y authorId se convierten a número con z.coerce.

export const artworkQuerySchema = z.object({
  // Número de página que se pide (empieza en 1)
  page: z.coerce
    .number({ error: 'page tiene que ser un número' })
    .int('page tiene que ser un número entero')
    .min(1, 'page empieza en 1')
    .default(1),
  // Cuántas obras hay en cada página (de 1 a 50)
  limit: z.coerce
    .number({ error: 'limit tiene que ser un número' })
    .int('limit tiene que ser un número entero')
    .min(1, 'limit tiene que ser al menos 1')
    .max(50, 'limit no puede ser mayor que 50')
    .default(10),
  // Texto a buscar en el título o la descripción
  search: z.string().trim().max(100, 'La búsqueda no puede superar los 100 caracteres').optional(),
  // Nombre de una categoría, por ejemplo "Retrato"
  category: z.string().trim().optional(),
  // Solo las obras de este usuario
  authorId: z.coerce
    .number({ error: 'authorId tiene que ser un número' })
    .int('authorId tiene que ser un número entero')
    .min(1, 'authorId tiene que ser mayor que 0')
    .optional(),
  // Ordenar por fecha de subida o por precio
  sortBy: z.enum(['date', 'price'], { error: 'sortBy solo puede ser date o price' }).default('date'),
  // asc = de menor a mayor, desc = de mayor a menor
  order: z.enum(['asc', 'desc'], { error: 'order solo puede ser asc o desc' }).default('desc'),
});

// Tipo de TypeScript sacado del esquema, para usarlo en el controlador y el servicio
export type ArtworkQuery = z.infer<typeof artworkQuerySchema>;
