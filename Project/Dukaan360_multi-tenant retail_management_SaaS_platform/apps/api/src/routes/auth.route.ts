import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate, authorizeRole, validateRequest } from '../middleware/auth.middleware.js';
import { bootstrapSchema, forgotPasswordSchema, loginSchema, refreshTokenSchema, resetPasswordSchema } from '../validators/auth.validator.js';

const router = Router();
const controller = new AuthController();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth requests, please try again later.' },
});

router.post('/bootstrap', authLimiter, validateRequest(bootstrapSchema), controller.bootstrap);
router.post('/login', authLimiter, validateRequest(loginSchema), controller.login);
router.post('/logout', authenticate, controller.logout);
router.post('/refresh', authLimiter, validateRequest(refreshTokenSchema), controller.refresh);
router.post('/forgot-password', authLimiter, validateRequest(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', authLimiter, validateRequest(resetPasswordSchema), controller.resetPassword);
router.get('/me', authenticate, authorizeRole(['SUPER_ADMIN', 'SUB_ADMIN', 'SHOP_OWNER', 'SHOP_EMPLOYEE']), controller.me);

export default router;
