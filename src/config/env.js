const dotenv = require('dotenv');

dotenv.config();

// Variables sin las que el backend no puede funcionar.
const requiredVariables = ['DATABASE_URL'];

const missingVariables = requiredVariables.filter((name) => {
  return typeof process.env[name] !== 'string' || process.env[name].trim() === '';
});

if (missingVariables.length > 0) {
  throw new Error(
    `Faltan variables de entorno obligatorias: ${missingVariables.join(', ')}. ` +
      'Copia .env.example a .env y rellénalas.',
  );
}

const port = Number(process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un entero entre 1 y 65535');
}

module.exports = {
  port,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  // Opcionales: se usarán en el ticket de autenticación (no hacen falta para INK-72).
  supabaseUrl: process.env.SUPABASE_URL || null,
  supabaseJwksUrl: process.env.SUPABASE_JWKS_URL || null,
};
