import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'O nome deve ter pelo menos 2 caracteres.').max(80),
    email: z.string().trim().email('Informe um e-mail válido.').max(254).transform((value) => value.toLowerCase()),
    password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres.').max(72),
  }),
  query: z.object({}),
  params: z.object({}),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Informe um e-mail válido.').transform((value) => value.toLowerCase()),
    password: z.string().min(1, 'Informe sua senha.').max(72),
  }),
  query: z.object({}),
  params: z.object({}),
});
