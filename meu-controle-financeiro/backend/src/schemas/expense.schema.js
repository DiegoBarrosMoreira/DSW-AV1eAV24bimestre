import { z } from 'zod';

const categories = ['ALIMENTACAO', 'TRANSPORTE', 'SAUDE', 'EDUCACAO', 'LAZER', 'MORADIA', 'COMPRAS', 'OUTROS'];
const statuses = ['PAID', 'PENDING'];
const expenseFields = {
  description: z.string().trim().min(1, 'A descrição é obrigatória.').max(120),
  amount: z.coerce.number().positive('O valor deve ser maior que zero.').max(9999999999.99),
  category: z.enum(categories),
  date: z.iso.date('Informe uma data válida no formato YYYY-MM-DD.'),
  status: z.enum(statuses),
  notes: z.string().trim().max(1000).nullable().optional(),
};

export const createExpenseSchema = z.object({ body: z.object({ ...expenseFields, status: expenseFields.status.default('PENDING') }), query: z.object({}), params: z.object({}) });
export const updateExpenseSchema = z.object({
  body: z.object(Object.fromEntries(Object.entries(expenseFields).map(([key, value]) => [key, value.optional()]))).refine((value) => Object.values(value).some((field) => field !== undefined), 'Informe ao menos um campo para atualizar.'),
  query: z.object({}),
  params: z.object({ id: z.string().min(1) }),
});
export const expenseIdSchema = z.object({ body: z.object({}), query: z.object({}), params: z.object({ id: z.string().min(1) }) });
export const listExpensesSchema = z.object({
  body: z.object({}),
  query: z.object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
    category: z.enum(categories).optional(),
    status: z.enum(statuses).optional(),
  }),
  params: z.object({}),
});
export const categoriesList = categories;
