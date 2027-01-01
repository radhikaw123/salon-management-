
import { Router } from 'express';
import { requireSession } from '../middlewares/session.middleware';
import {
  getAppointmentCatalog,
  listAppointments,
  createAppointment,
  updateAppointmentStatus,
} from '../controllers/appointment.controller';

const router = Router();

router.use(requireSession);

router.get('/catalog', getAppointmentCatalog);
router.get('/', listAppointments);
router.post('/', createAppointment);
router.patch('/:id/status', updateAppointmentStatus);

export default router;
