import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';

const jwtSecret = process.env.JWT_SECRET || 'inkpixi_super_secret_2026';

type RegisterUserData = {
  email: string;
  username: string;
  password: string;
  fullName?: string;
};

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

export const registerUser = async (data: RegisterUserData) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.email }, { username: data.username }],
    },
  });

  if (existingUser) {
    throw new Error('El email o nombre de usuario ya está registrado');
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      username: data.username,
      passwordHash,
      fullName: data.fullName || data.username,
    },
  });

  return toAuthResult(user);
};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new Error('Credenciales incorrectas');
  }

  return toAuthResult(user);
};
