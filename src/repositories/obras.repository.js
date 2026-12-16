const { prisma } = require('../config/prisma');
const AppError = require('../utils/AppError');
const { logDbError } = require('../utils/logDbError');

// Una "obra" es una fila de la tabla "Image" (dibujo subido por un artista).
// Este fichero es el ÚNICO sitio de las obras que habla con el ORM.
async function findAllObras() {
  try {
    return await prisma.image.findMany({
      orderBy: { uploadedAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        price: true,
        format: true,
        width: true,
        height: true,
        uploadedAt: true,
        user: {
          select: { id: true, username: true, fullName: true, avatarUrl: true },
        },
        categories: {
          select: { category: { select: { id: true, name: true } } },
        },
      },
    });
  } catch (error) {
    logDbError('listado de obras', error);
    throw new AppError('No se pudieron obtener las obras', 500);
  }
}

module.exports = { findAllObras };
