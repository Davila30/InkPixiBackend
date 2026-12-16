const app = require('./app');
const { port, nodeEnv } = require('./config/env');
const { prisma } = require('./config/prisma');

const server = app.listen(port, () => {
  console.log(`InkPixi API escuchando en http://localhost:${port} (${nodeEnv})`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`El puerto ${port} ya está en uso. Cierra el otro proceso o cambia PORT en .env`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

// Cierre ordenado: Ctrl+C o parada del servicio.
async function shutdown(signal) {
  console.log(`${signal} recibido, cerrando...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
