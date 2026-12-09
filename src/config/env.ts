import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }
  return value;
}

const databaseUrl = getRequiredEnv('DATABASE_URL');
const jwtSecret = getRequiredEnv('JWT_SECRET');

if (isProduction && jwtSecret.length < 32) {
  throw new Error(
    'En producción, JWT_SECRET debe tener al menos 32 caracteres por seguridad.'
  );
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 3000,
  databaseUrl,
  directUrl: process.env.DIRECT_URL?.trim() || '',
  jwtSecret,
} as const;