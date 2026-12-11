import { prisma } from '../config/prisma.js';
import { HttpError } from '../errors/http-error.js';
import { artworkInclude, toArtworkDto } from './artwork.service.js';

/** Perfil del usuario autenticado: datos públicos, portfolio y sus obras (nunca el hash de la contraseña) */
export async function getMyProfile(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      avatarUrl: true,
      location: true,
      createdAt: true,
      portfolio: { select: { title: true, description: true } },
      images: {
        orderBy: { uploadedAt: 'desc' },
        include: artworkInclude,
      },
    },
  });

  if (!user) {
    throw new HttpError(404, 'Usuario no encontrado');
  }

  const { images, portfolio, ...profile } = user;
  return {
    ...profile,
    portfolio: portfolio ? { title: portfolio.title, description: portfolio.description } : null,
    artworks: images.map(toArtworkDto),
  };
}
