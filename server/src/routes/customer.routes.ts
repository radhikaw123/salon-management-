import { Router } from 'express';
import { requireSession } from '../middlewares/session.middleware';
import {
  listAssignableEmployees,
  listCustomers,
  createCustomer,
  updateCustomer,
} from '../controllers/customer.controller';

const router = Router();

router.use(requireSession);

router.get('/employees', listAssignableEmployees);
router.get('/', listCustomers);
router.post('/', createCustomer);
router.patch('/:id', updateCustomer);

export default router;