import { Router } from 'express';
import adminRoutes from './adminRoutes';
import authRoutes from './authRoutes';
import healthRoutes from './healthRoutes';
import orderRoutes from './orderRoutes';
import paymentRoutes from './paymentRoutes';
import productRoutes from './productRoutes';

const router = Router();

router.use('/api/auth', authRoutes);
router.use('/api/admin', adminRoutes);
router.use('/api/health', healthRoutes);
router.use('/api/products', productRoutes);
router.use('/api/orders', orderRoutes);
router.use('/api/payments', paymentRoutes);

export default router;
