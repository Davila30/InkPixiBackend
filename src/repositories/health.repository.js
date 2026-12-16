const { prisma } = require('../config/prisma');
const AppError = require('../utils/AppError');
const { logDbError } = require('../utils/logDbError');

// Consulta mínima para saber si PostgreSQL (Supabase) responde.
async function pingDatabase() {
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    logDbError('health check', error);
    throw new AppError('Base de datos no disponible', 503);
  }
}

module.exports = { pingDatabase };
