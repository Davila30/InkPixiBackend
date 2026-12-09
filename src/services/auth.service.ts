import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('FATAL: JWT_SECRET no está definido en las variables de entorno.');
}

export class AuthConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthConflictError';
  }
}

export class AuthUnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthUnauthorizedError';
  }
}

const createAccessToken = (userId: number): string =>
  jwt.sign({ userId }, jwtSecret, { expiresIn: '7d' });

const toAuthResult = (user: {
  id: number;
  email: string;
  username: string;
  fullName: string;
  avatarUrl: string | null;
}) => ({
  accessToken: createAccessToken(user.id),
  user: {
    id: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
  },
});

export const registerUser = async (data: RegisterInput) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  if (existingUser) {
    throw new AuthConflictError('El email o nombre de usuario ya está registrado');
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      username: data.username,
      passwordHash,
      fullName: data.fullName,
    },
  });

  return toAuthResult(user);
};

export const loginUser = async ({ email, password }: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AuthUnauthorizedError('Credenciales incorrectas');
  }

  return toAuthResult(user);
};