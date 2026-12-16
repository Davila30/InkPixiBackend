const AppError = require('../utils/AppError');
const { isProduction } = require('../config/env');

// Middleware global de errores (4 parámetros: así Express sabe que es de errores).
// Siempre responde JSON { error, status }.
function errorHandler(error, _req, res, _next) {
  let status = 500;
  let message = 'Error interno del servidor';

  if (error instanceof AppError) {
    status = error.status;
    message = error.message;
  } else if (error && error.type === 'entity.parse.failed') {
    // JSON mal formado en el body de la petición
    status = 400;
    message = 'El cuerpo de la petición no es un JSON válido';
  } else if (error && Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    status = error.status;
    message = 'Petición no válida';
  }

  if (status >= 500) {
    console.error('[ERROR]', error);
  }

  const body = { error: message, status };

  // Fuera de producción ayuda ver qué ha fallado de verdad.
  if (!isProduction && status >= 500 && !(error instanceof AppError) && error && error.message) {
    body.detail = error.message;
  }

  res.status(status).json(body);
}

module.exports = errorHandler;
