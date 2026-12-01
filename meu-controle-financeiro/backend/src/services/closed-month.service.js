import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import { validateMonth } from '../utils/month.js';

export async function listClosedMonths(userId) {
  return prisma.closedMonth.findMany({ where: { userId }, orderBy: { month: 'desc' }, select: { month: true, closedAt: true } });
}

export async function closeMonth(userId, rawMonth) {
  const month = validateMonth(rawMonth);
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`${userId}:${month}`}))`;
    const existing = await tx.closedMonth.findUnique({ where: { userId_month: { userId, month } } });
    if (existing) throw new AppError(`O mês ${month} já está encerrado.`, 409);
    return tx.closedMonth.create({ data: { userId, month }, select: { month: true, closedAt: true } });
  });
}
