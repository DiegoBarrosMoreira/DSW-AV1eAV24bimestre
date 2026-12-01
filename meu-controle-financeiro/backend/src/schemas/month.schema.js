import { z } from 'zod';

export const monthSchema = z.object({
  body: z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Informe o mês no formato YYYY-MM.') }),
  query: z.object({}),
  params: z.object({}),
});
