
import { Router } from 'express';
import {
  register,
  login,
} from '../controllers/auth.controller';
import { requireSession } from '../middlewares/session.middleware';
import { getMe } from '../controllers/profile.controller';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireSession, getMe);
export default router;
