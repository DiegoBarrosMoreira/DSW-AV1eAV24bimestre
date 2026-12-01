import * as closedMonthService from '../services/closed-month.service.js';

export async function list(request, response) {
  response.json({ closedMonths: await closedMonthService.listClosedMonths(request.user.id) });
}

export async function close(request, response) {
  const closedMonth = await closedMonthService.closeMonth(request.user.id, request.validated.body.month);
  response.status(201).json({ closedMonth, message: `Mês ${closedMonth.month} encerrado. As despesas não poderão ser alteradas nem excluídas.` });
}
