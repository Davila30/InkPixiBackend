import { Prisma, SaveType } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../errors/http-error.js';
import type { CreateArtworkInput, UpdateArtworkInput } from '../schemas/artwork.schema.js';
import { deleteImage, uploadImage } from './image.service.js';

/** Qué datos se cargan de cada obra para construir la respuesta */
export const artworkInclude = {
  user: { select: { id: true, fullName: true } },
  categories: { select: { category: { select: { name: true } } } },
  _count: { select: { favorites: { where: { type: SaveType.FAVORITE } } } },
} satisfies Prisma.ImageInclude;

type ArtworkRecord = Prisma.ImageGetPayload<{ include: typeof artworkInclude }>;

/** Obra tal y como la devuelve la API (ver docs/api-contract.md) */
export function toArtworkDto(record: ArtworkRecord) {
  return {
    id: record.id,
    title: record.title,
    description: record.description,
    imageUrl: record.url,
    publicId: record.publicId,
    width: record.width,
    height: record.height,
    // En la base de datos es Decimal; la API lo devuelve como número (o null si no está a la venta)
    price: record.price === null ? null : record.price.toNumber(),
    authorId: record.userId,
    author: record.user.fullName,
    categories: record.categories.map((item) => item.category.name).sort(),
    likes: record._count.favorites,
    uploadedAt: record.uploadedAt,
  };
}

/** Convierte los nombres de categoría (sin distinguir mayúsculas) en ids. 400 si alguna no existe. */
async function resolveCategoryIds(names: string[]): Promise<number[]> {
  const all = await prisma.category.findMany({ select: { id: true, name: true } });
  const byName = new Map(all.map((category) => [category.name.toLowerCase(), category.id]));

  const unknown = names.filter((name) => !byName.has(name.toLowerCase()));
  if (unknown.length > 0) {
    const message = `Categorías no válidas: ${unknown.join(', ')}`;
    throw new HttpError(400, message, [{ field: 'categories', message }]);
  }
  return names.map((name) => byName.get(name.toLowerCase()) as number);
}

/** Intenta borrar una imagen de Cloudinary; si falla solo lo registra (no debe romper la operación) */
async function deleteImageQuietly(publicId: string, reason: string): Promise<void> {
  try {
    await deleteImage(publicId);
  } catch (error) {
    console.error(`No se pudo borrar la imagen ${publicId} de Cloudinary (${reason}):`, error);
  }
}

function isRecordNotFound(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

/** Crea la obra del usuario: sube la imagen y guarda la obra con sus categorías en una sola operación */
export async function createArtwork(userId: number, input: CreateArtworkInput, file: Buffer) {
  // Se valida todo lo que se pueda ANTES de subir la imagen
  const categoryIds = await resolveCategoryIds(input.categories);
  const image = await uploadImage(file);

  try {
    const record = await prisma.image.create({
      data: {
        userId,
        title: input.title,
        description: input.description,
        price: input.price,
        url: image.url,
        publicId: image.publicId,
        format: image.format,
        width: image.width,
        height: image.height,
        bytes: image.bytes,
        categories: { create: categoryIds.map((categoryId) => ({ categoryId })) },
      },
      include: artworkInclude,
    });
    return toArtworkDto(record);
  } catch (error) {
    // Si la base de datos falla, la imagen que acabamos de subir quedaría huérfana
    await deleteImageQuietly(image.publicId, 'falló el guardado en la base de datos');
    throw error;
  }
}

/**
 * Actualiza una obra (solo se cambia lo que se envía).
 * Con imagen nueva: se sube la nueva, se actualiza url/publicId y se borra la antigua.
 */
export async function updateArtwork(
  artworkId: number,
  oldPublicId: string,
  input: UpdateArtworkInput,
  file?: Buffer
) {
  const hasChanges =
    file !== undefined ||
    input.title !== undefined ||
    input.description !== undefined ||
    input.price !== undefined ||
    input.categories !== undefined;
  if (!hasChanges) {
    throw new HttpError(400, 'No hay ningún cambio que guardar');
  }

  const categoryIds = input.categories ? await resolveCategoryIds(input.categories) : undefined;
  const image = file ? await uploadImage(file) : undefined;

  const data: Prisma.ImageUpdateInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.price !== undefined) data.price = input.price;
  if (image) {
    data.url = image.url;
    data.publicId = image.publicId;
    data.format = image.format;
    data.width = image.width;
    data.height = image.height;
    data.bytes = image.bytes;
  }
  if (categoryIds) {
    // Las categorías enviadas sustituyen a las anteriores
    data.categories = {
      deleteMany: {},
      create: categoryIds.map((categoryId) => ({ categoryId })),
    };
  }

  try {
    const record = await prisma.image.update({
      where: { id: artworkId },
      data,
      include: artworkInclude,
    });
    if (image) {
      await deleteImageQuietly(oldPublicId, 'imagen sustituida');
    }
    return toArtworkDto(record);
  } catch (error) {
    if (image) {
      await deleteImageQuietly(image.publicId, 'falló la actualización en la base de datos');
    }
    if (isRecordNotFound(error)) {
      throw new HttpError(404, 'Obra no encontrada');
    }
    throw error;
  }
}

/** Borra la obra y, después, su imagen. Si la imagen falla solo se registra. */
export async function deleteArtwork(artworkId: number, publicId: string): Promise<void> {
  try {
    await prisma.image.delete({ where: { id: artworkId } });
  } catch (error) {
    if (isRecordNotFound(error)) {
      throw new HttpError(404, 'Obra no encontrada');
    }
    throw error;
  }
  await deleteImageQuietly(publicId, 'obra eliminada');
}
