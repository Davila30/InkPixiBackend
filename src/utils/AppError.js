// Error "esperado" con código HTTP. El errorHandler lo convierte en JSON.
class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

module.exports = AppError;
