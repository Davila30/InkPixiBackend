import { z } from 'zod';

// Los campos llegan como multipart/form-data, así que todo viene como texto.
// "price" y "categories" necesitan un tratamiento especial.

const MAX_PRICE = 99_999_999.99; // límite de la columna Decimal(10, 2)

const titleField = z
  .string({ error: 'El título es obligatorio' })
  .trim()
  .min(1, 'El título es obligatorio')
  .max(120, 'El título no puede superar los 120 caracteres');

// Descripción vacía = sin descripción (null)
const descriptionField = z
  .string()
  .trim()
  .max(2000, 'La descripción no puede superar los 2000 caracteres')
  .transform((value) => (value === '' ? null : value));

// Precio vacío = no está a la venta (null). Admite "12", "12.5", "12,50".
const priceField = z.union([
  z.literal('').transform(() => null),
  z
    .string()
    .trim()
    .regex(/^\d+([.,]\d{1,2})?$/, 'El precio debe ser un número positivo con hasta 2 decimales')
    .transform((value) => Number(value.replace(',', '.')))
    .refine((value) => value <= MAX_PRICE, 'El precio es demasiado alto'),
]);

// Acepta una categoría suelta, varias campos "categories" repetidos o una lista separada por comas
function toCategoryList(value: unknown): unknown {
  if (value === undefined) {
    return undefined;
  }
  const items = (Array.isArray(value) ? value : [value]).flatMap((item) =>
    typeof item === 'string' ? item.split(',') : [item]
  );
  const names = items
    .map((item) => (typeof item === 'string' ? item.trim() : item))
    .filter((item) => item !== '');
  // Sin repetidos (sin distinguir mayúsculas)
  return names.filter(
    (name, index) =>
      names.findIndex((other) => String(other).toLowerCase() === String(name).toLowerCase()) === index
  );
}

const categoriesList = z
  .array(z.string(), { error: 'Las categorías no son válidas' })
  .min(1, 'Indica al menos una categoría')
  .max(5, 'Una obra puede tener como máximo 5 categorías');

/** POST /artworks: título y categorías obligatorios; descripción y precio opcionales */
export const createArtworkSchema = z.object({
  title: titleField,
  description: descriptionField.optional().transform((value) => value ?? null),
  price: priceField.optional().transform((value) => value ?? null),
  categories: z.preprocess(toCategoryList, categoriesList),
});

/**
 * PUT /artworks/:id: todos los campos son opcionales y solo se cambia lo que se envía.
 * Para quitar el precio o la descripción se envía el campo vacío.
 */
export const updateArtworkSchema = z.object({
  title: titleField.optional(),
  description: descriptionField.optional(),
  price: priceField.optional(),
  categories: z.preprocess(toCategoryList, categoriesList.optional()),
});

export type CreateArtworkInput = z.infer<typeof createArtworkSchema>;
export type UpdateArtworkInput = z.infer<typeof updateArtworkSchema>;
