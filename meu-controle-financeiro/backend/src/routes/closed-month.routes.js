import { Router } from 'express';
import * as closedMonthController from '../controllers/closed-month.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import { monthSchema } from '../schemas/month.schema.js';

const router = Router();
router.use(authenticate);
router.get('/', closedMonthController.list);
router.post('/', validate(monthSchema), closedMonthController.close);
export default router;
