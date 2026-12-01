import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { monthFromDate } from '../utils/month.js';

const dateFilter = (month) => {
  if (!month) return {};
  const [year, monthNumber] = month.split('-').map(Number);
  return { gte: new Date(Date.UTC(year, monthNumber - 1, 1)), lt: new Date(Date.UTC(year, monthNumber, 1)) };
};

const asResponse = (expense) => ({ ...expense, amount: Number(expense.amount) });
const monthLockKey = (userId, month) => `${userId}:${month}`;

async function lockMonths(tx, userId, months) {
  for (const month of [...new Set(months)].sort()) {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${monthLockKey(userId, month)}))`;
  }
}

async function requireOpenMonth(tx, userId, month) {
  const closed = await tx.closedMonth.findUnique({ where: { userId_month: { userId, month } } });
  if (closed) throw new AppError(`O mês ${month} está encerrado. Despesas desse mês não podem ser alteradas ou excluídas.`, 409);
}

export async function listExpenses(userId, filters) {
  const where = {
    userId,
    ...(filters.month ? { date: dateFilter(filters.month) } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.status ? { status: filters.status } : {}),
  };
  const rows = await prisma.expense.findMany({ where, orderBy: [{ date: 'desc' }, { createdAt: 'desc' }] });
  return rows.map(asResponse);
}

export async function createExpense(userId, input) {
  const month = monthFromDate(input.date);
  const expense = await prisma.$transaction(async (tx) => {
    await lockMonths(tx, userId, [month]);
    await requireOpenMonth(tx, userId, month);
    return tx.expense.create({ data: { ...input, date: new Date(`${input.date}T00:00:00.000Z`), userId } });
  });
  return asResponse(expense);
}

export async function updateExpense(userId, id, input) {
  const expense = await prisma.$transaction(async (tx) => {
    const current = await tx.expense.findFirst({ where: { id, userId } });
    if (!current) throw new AppError('Despesa não encontrada.', 404);
    const oldMonth = monthFromDate(current.date);
    const newMonth = input.date ? monthFromDate(input.date) : oldMonth;
    await lockMonths(tx, userId, [oldMonth, newMonth]);
    await requireOpenMonth(tx, userId, oldMonth);
    if (newMonth !== oldMonth) await requireOpenMonth(tx, userId, newMonth);
    return tx.expense.update({
      where: { id },
      data: { ...input, ...(input.date ? { date: new Date(`${input.date}T00:00:00.000Z`) } : {}) },
    });
  });
  return asResponse(expense);
}

export async function deleteExpense(userId, id) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.expense.findFirst({ where: { id, userId } });
    if (!current) throw new AppError('Despesa não encontrada.', 404);
    const month = monthFromDate(current.date);
    await lockMonths(tx, userId, [month]);
    await requireOpenMonth(tx, userId, month);
    await tx.expense.delete({ where: { id } });
  });
}

export async function getDashboard(userId, month) {
  const where = { userId, date: dateFilter(month) };
  const [total, paid, pending, recent, closedMonth] = await Promise.all([
    prisma.expense.aggregate({ where, _sum: { amount: true }, _count: { _all: true } }),
    prisma.expense.aggregate({ where: { ...where, status: 'PAID' }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.expense.aggregate({ where: { ...where, status: 'PENDING' }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.expense.findMany({ where, orderBy: [{ date: 'desc' }, { createdAt: 'desc' }], take: 5 }),
    prisma.closedMonth.findUnique({ where: { userId_month: { userId, month } } }),
  ]);
  return {
    month,
    total: Number(total._sum.amount ?? 0),
    paid: Number(paid._sum.amount ?? 0),
    pending: Number(pending._sum.amount ?? 0),
    count: total._count._all,
    paidCount: paid._count._all,
    pendingCount: pending._count._all,
    recent: recent.map(asResponse),
    isClosed: Boolean(closedMonth),
  };
}
