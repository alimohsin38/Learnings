import type { Request, Response } from 'express';
import { subscriptionService } from '../services/subscription.service.js';

export class SubscriptionController {
  constructor(private readonly service = subscriptionService) {}

  listPlans = (_req: Request, res: Response) => {
    const plans = ['MONTHLY', 'YEARLY'].map((code) => this.service.getPlan(code as 'MONTHLY' | 'YEARLY'));
    res.status(200).json({ success: true, data: plans });
  };

  initiatePayment = async (req: Request, res: Response) => {
    try {
      const result = this.service.initiatePayment({
        shopId: req.body.shopId,
        planCode: req.body.planCode,
        customerName: req.body.customerName,
        customerEmail: req.body.customerEmail,
        idempotencyKey: req.body.idempotencyKey,
        provider: req.body.provider,
        amountOverride: req.body.amountOverride,
      });

      res.status(201).json({ success: true, data: result, message: 'Payment initiated successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payment initiation failed';
      res.status(400).json({ success: false, message });
    }
  };

  verifyPayment = async (req: Request, res: Response) => {
    try {
      const result = this.service.verifyPayment({
        shopId: req.body.shopId,
        paymentId: req.body.paymentId,
        provider: req.body.provider,
        orderId: req.body.orderId,
        signature: req.body.signature,
        idempotencyKey: req.body.idempotencyKey,
      });

      res.status(200).json({ success: true, data: result, message: 'Payment verified successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payment verification failed';
      res.status(400).json({ success: false, message });
    }
  };

  webhook = async (req: Request, res: Response) => {
    try {
      const result = this.service.processWebhook(req.body, req.headers['x-signature'] as string, (req.body.provider ?? 'RAZORPAY') as 'RAZORPAY' | 'CASHFREE');
      res.status(200).json({ success: true, data: result, message: 'Webhook processed successfully' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Webhook processing failed';
      res.status(400).json({ success: false, message });
    }
  };
}
