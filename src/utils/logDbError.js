// Muestra en la consola del servidor la causa real de un fallo de base de datos
// (código de Prisma + primera línea del mensaje) sin devolverla al cliente.
// Quita cualquier cadena de conexión por si apareciera en el mensaje.
function logDbError(operation, error) {
  const firstLine = String(error && error.message ? error.message : error)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .pop();

  const safeMessage = (firstLine || '').replace(/postgres(ql)?:\/\/\S+/gi, '[conexión oculta]');

  console.error(`[DB] Error en ${operation}`, {
    code: (error && error.code) || null,
    message: safeMessage,
  });
}

module.exports = { logDbError };
