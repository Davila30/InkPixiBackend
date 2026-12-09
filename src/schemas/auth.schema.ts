import { z } from 'zod';

// Email: sin espacios, en minúsculas y con formato válido.
// Se normaliza igual en registro y login para que "Ana@x.com" y "ana@x.com" sean la misma cuenta.
const emailField = z
  .string({ error: 'El email es obligatorio' })
  .trim()
  .toLowerCase()
  .email('El formato del email no es válido');

export const registerSchema = z
  .object({
    email: emailField,
    username: z
      .string({ error: 'El nombre de usuario es obligatorio' })
      .trim()
      .min(3, 'El nombre de usuario debe tener al menos 3 caracteres')
      .max(30, 'El nombre de usuario no puede superar los 30 caracteres')
      .regex(
        /^[a-zA-Z0-9_]+$/,
        'El nombre de usuario solo puede contener letras, números y guiones bajos'
      ),
    password: z
      .string({ error: 'La contraseña es obligatoria' })
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      // bcrypt solo usa los primeros 72 bytes de la contraseña
      .max(72, 'La contraseña no puede superar los 72 caracteres'),
    // Opcional: si falta o viene vacío, se usa el username (ver transform)
    fullName: z
      .string()
      .trim()
      .max(100, 'El nombre completo no puede superar los 100 caracteres')
      .optional(),
  })
  .transform((data) => ({
    ...data,
    fullName: data.fullName || data.username,
  }));

export const loginSchema = z.object({
  email: emailField,
  // Al iniciar sesión solo se exige que no esté vacía
  password: z
    .string({ error: 'La contraseña es obligatoria' })
    .min(1, 'La contraseña es obligatoria'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;