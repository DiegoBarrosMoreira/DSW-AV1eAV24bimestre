import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema } from '../src/schemas/auth.schema.js';
import { createExpenseSchema, updateExpenseSchema } from '../src/schemas/expense.schema.js';
import { monthSchema } from '../src/schemas/month.schema.js';

test('cadastro normaliza e-mail e aceita senha com oito caracteres', () => {
  const result = registerSchema.safeParse({
    body: { name: 'Ana Exemplo', email: 'ANA@EXAMPLE.COM', password: '12345678' },
    query: {}, params: {},
  });
  assert.equal(result.success, true);
  assert.equal(result.data.body.email, 'ana@example.com');
});

test('cadastro rejeita senha curta', () => {
  const result = registerSchema.safeParse({
    body: { name: 'Ana', email: 'ana@example.com', password: '123' },
    query: {}, params: {},
  });
  assert.equal(result.success, false);
});

test('despesa aceita valores válidos e converte amount em número', () => {
  const result = createExpenseSchema.safeParse({
    body: { description: 'Mercado', amount: '45.90', category: 'ALIMENTACAO', date: '2026-11-18' },
    query: {}, params: {},
  });
  assert.equal(result.success, true);
  assert.equal(result.data.body.amount, 45.9);
  assert.equal(result.data.body.status, 'PENDING');
});

test('despesa rejeita categoria inválida e valor zero', () => {
  const result = createExpenseSchema.safeParse({
    body: { description: 'Teste', amount: 0, category: 'INVALIDA', date: '2026-11-18' },
    query: {}, params: {},
  });
  assert.equal(result.success, false);
});

test('edição rejeita objeto vazio', () => {
  const result = updateExpenseSchema.safeParse({ body: {}, query: {}, params: { id: 'expense-id' } });
  assert.equal(result.success, false);
});

test('fechamento aceita mês válido e rejeita formato inválido', () => {
  const valid = monthSchema.safeParse({ body: { month: '2026-11' }, query: {}, params: {} });
  const invalid = monthSchema.safeParse({ body: { month: '2026-13' }, query: {}, params: {} });
  assert.equal(valid.success, true);
  assert.equal(invalid.success, false);
});
