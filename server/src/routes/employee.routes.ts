import { Router } from 'express';
import { requireOwner } from '../middlewares/ownerAuth.middleware';
import { createEmployee, listEmployees, updateEmployee , deleteEmployee} from '../controllers/employee.controller';

const router = Router();
router.use(requireOwner);
router.get('/', listEmployees);
router.post('/', createEmployee);
router.patch('/:id', updateEmployee);
router.delete('/:id', deleteEmployee);
export default router;