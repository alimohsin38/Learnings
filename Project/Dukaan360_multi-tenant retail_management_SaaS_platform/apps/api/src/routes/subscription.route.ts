import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller.js';

const router = Router();
const controller = new SubscriptionController();

router.get('/plans', controller.listPlans);
router.post('/payments/initiate', controller.initiatePayment);
router.post('/payments/verify', controller.verifyPayment);
router.post('/webhooks', controller.webhook);

export default router;
