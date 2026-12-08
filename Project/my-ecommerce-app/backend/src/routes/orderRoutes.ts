import { Router } from 'express';
import {
  createOrder,
  deletePendingOrder,
  getCurrentUserOrders,
  getOrderById,
  getOrders,
  requestOrderReturn,
  resolveReturnRequest,
  updateOrderStatus,
  updatePendingOrder,
} from '../controllers/orderController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/', createOrder);
router.get('/me', authenticate, getCurrentUserOrders);
router.get('/', getOrders);
router.patch('/:id', authenticate, updatePendingOrder);
router.delete('/:id', authenticate, deletePendingOrder);
router.post('/:id/return', authenticate, requestOrderReturn);
router.patch('/:id/status', authenticate, requireAdmin, updateOrderStatus);
router.patch('/:id/return-status', authenticate, requireAdmin, resolveReturnRequest);
router.get('/:id', getOrderById);

export default router;
