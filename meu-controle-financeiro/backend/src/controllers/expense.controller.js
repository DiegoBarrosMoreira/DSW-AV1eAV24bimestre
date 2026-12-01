import * as expenseService from '../services/expense.service.js';

export async function list(request, response) {
  response.json({ expenses: await expenseService.listExpenses(request.user.id, request.validated.query) });
}

export async function create(request, response) {
  const expense = await expenseService.createExpense(request.user.id, request.validated.body);
  response.status(201).json({ expense });
}

export async function update(request, response) {
  const expense = await expenseService.updateExpense(request.user.id, request.validated.params.id, request.validated.body);
  response.json({ expense });
}

export async function remove(request, response) {
  await expenseService.deleteExpense(request.user.id, request.validated.params.id);
  response.status(204).end();
}

export async function dashboard(request, response) {
  const month = request.validated.query.month ?? new Date().toISOString().slice(0, 7);
  response.json({ dashboard: await expenseService.getDashboard(request.user.id, month) });
}
