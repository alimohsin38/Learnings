import { Router } from 'express';
import { createAdminUser, deleteAdminUser, getAdminUsers, updateAdminUser } from '../controllers/authController';
import { deleteAdminOrder, getAdminOrders, updateAdminOrder } from '../controllers/orderController';
import { createAdminProduct, deleteAdminProduct, getAdminProducts, updateAdminProduct } from '../controllers/productController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/users', authenticate, requireAdmin, getAdminUsers);
router.post('/users', authenticate, requireAdmin, createAdminUser);
router.patch('/users/:id', authenticate, requireAdmin, updateAdminUser);
router.delete('/users/:id', authenticate, requireAdmin, deleteAdminUser);

router.get('/orders', authenticate, requireAdmin, getAdminOrders);
router.patch('/orders/:id', authenticate, requireAdmin, updateAdminOrder);
router.delete('/orders/:id', authenticate, requireAdmin, deleteAdminOrder);

router.get('/products', authenticate, requireAdmin, getAdminProducts);
router.post('/products', authenticate, requireAdmin, createAdminProduct);
router.patch('/products/:id', authenticate, requireAdmin, updateAdminProduct);
router.delete('/products/:id', authenticate, requireAdmin, deleteAdminProduct);

export default router;
