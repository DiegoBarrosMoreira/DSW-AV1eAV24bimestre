import { AppError } from './errors.js';

export function validateMonth(value) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value ?? '')) {
    throw new AppError('Informe o mês no formato YYYY-MM.', 400);
  }
  return value;
}

export function monthFromDate(date) {
  return new Date(date).toISOString().slice(0, 7);
}
