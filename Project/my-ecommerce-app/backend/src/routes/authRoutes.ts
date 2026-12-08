import { Router } from 'express';
import {
  getCaptchaChallenge,
  getCurrentUser,
  login,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/captcha', getCaptchaChallenge);
router.get('/me', authenticate, getCurrentUser);
router.post('/login', login);
router.post('/register', registerUser);
router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password', resetPassword);

export default router;
