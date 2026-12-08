import { Router } from 'express';
import { createPaymentOrder, razorpayWebhook, verifyPayment, webhookHealth } from '../controllers/paymentController';

const router = Router();

router.post('/create-order', createPaymentOrder);
router.post('/verify', verifyPayment);
router.post('/webhook', razorpayWebhook);
router.get('/webhook-health', webhookHealth);

export default router;
