import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../errors/http-error.js';
import type { ArtworkQuery } from '../schemas/catalog.schema.js';
import { artworkInclude, toArtworkDto } from './artwork.service.js';

/**
 * Listado paginado de obras para el catálogo.
 * Todo (filtros, orden y páginas) se hace en la base de datos, no en JavaScript.
 */
export async function getArtworks(query: ArtworkQuery) {
  // 1. Filtros (where). Solo se añade lo que venga en la petición.
  const where: Prisma.ImageWhereInput = {};

  if (query.search) {
    // Busca el texto en el título o en la descripción, sin distinguir mayúsculas
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  if (query.category) {
    // Relación N:M: la obra tiene que tener alguna categoría con ese nombre
    where.categories = {
      some: { category: { name: { equals: query.category, mode: 'insensitive' } } },
    };
  }

  if (query.authorId) {
    where.userId = query.authorId;
  }

  // 2. Orden. Las obras sin precio van al final. El id desempata para que el orden sea siempre el mismo.
  let orderBy: Prisma.ImageOrderByWithRelationInput[];
  if (query.sortBy === 'price') {
    orderBy = [{ price: { sort: query.order, nulls: 'last' } }, { id: query.order }];
  } else {
    orderBy = [{ uploadedAt: query.order }, { id: query.order }];
  }

  // 3. Páginas: skip = cuántas obras se saltan, take = cuántas se cogen
  const skip = (query.page - 1) * query.limit;

  // findMany y count en una sola transacción para que el total cuadre con la página
  const [records, total] = await prisma.$transaction([
    prisma.image.findMany({ where, orderBy, skip, take: query.limit, include: artworkInclude }),
    prisma.image.count({ where }),
  ]);

  return {
    data: records.map(toArtworkDto),
    page: query.page,
    limit: query.limit,
    total,
    // Como mínimo 1 página, aunque no haya obras
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

/** Una obra por su id. 404 si no existe. */
export async function getArtworkById(id: number) {
  const record = await prisma.image.findUnique({
    where: { id },
    include: artworkInclude,
  });

  if (!record) {
    throw new HttpError(404, 'Obra no encontrada');
  }

  return toArtworkDto(record);
}
