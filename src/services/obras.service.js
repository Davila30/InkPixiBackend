const { findAllObras } = require('../repositories/obras.repository');

// Convierte una fila de la base de datos en el JSON del contrato REST.
// Los clientes (Angular y Android) solo conocen esta forma, no el esquema de Prisma.
function toObraDto(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.url,
    // Prisma devuelve Decimal; el contrato usa número (null = no está a la venta).
    price: row.price === null ? null : Number(row.price),
    forSale: row.price !== null,
    format: row.format,
    width: row.width,
    height: row.height,
    uploadedAt: row.uploadedAt,
    artist: {
      id: row.user.id,
      username: row.user.username,
      fullName: row.user.fullName,
      avatarUrl: row.user.avatarUrl,
    },
    categories: row.categories.map((item) => item.category),
  };
}

async function getAllObras() {
  const rows = await findAllObras();
  return rows.map(toObraDto);
}

module.exports = { getAllObras, toObraDto };
