import { Router } from 'express';
import * as expenseController from '../controllers/expense.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import { createExpenseSchema, expenseIdSchema, listExpensesSchema, updateExpenseSchema } from '../schemas/expense.schema.js';
import { dashboardSchema } from '../schemas/dashboard.schema.js';

const router = Router();
router.use(authenticate);
router.get('/dashboard', validate(dashboardSchema), expenseController.dashboard);
router.get('/', validate(listExpensesSchema), expenseController.list);
router.post('/', validate(createExpenseSchema), expenseController.create);
router.patch('/:id', validate(updateExpenseSchema), expenseController.update);
router.delete('/:id', validate(expenseIdSchema), expenseController.remove);
export default router;
