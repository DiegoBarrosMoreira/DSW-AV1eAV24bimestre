import { Router } from 'express';
import authRoutes from './auth.routes.js';
import expenseRoutes from './expense.routes.js';
import closedMonthRoutes from './closed-month.routes.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/expenses', expenseRoutes);
router.use('/closed-months', closedMonthRoutes);
export default router;
