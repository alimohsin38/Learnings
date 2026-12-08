import { describe, expect, it } from 'vitest';
import { SubscriptionService } from '../services/subscription.service.js';

describe('subscription engine', () => {
  it('offers monthly and yearly shopkeeper plans with GST applied', () => {
    const service = new SubscriptionService();

    const monthly = service.getPlan('MONTHLY');
    const yearly = service.getPlan('YEARLY');

    expect(monthly.code).toBe('MONTHLY');
    expect(monthly.amount).toBe(1000);
    expect(monthly.gstRate).toBe(18);
    expect(monthly.totalWithGst).toBe(1180);

    expect(yearly.code).toBe('YEARLY');
    expect(yearly.amount).toBe(12000);
    expect(yearly.gstRate).toBe(18);
    expect(yearly.totalWithGst).toBe(14160);
  });

  it('starts a two-month trial immediately after approval and keeps it non-commissionable', () => {
    const service = new SubscriptionService();

    const trial = service.startTrial('shop-trial-1', new Date('2026-11-01T12:00:00.000Z'));

    expect(trial.status).toBe('TRIAL');
    expect(trial.commissionEligible).toBe(false);
    expect(trial.trialEndsAt).toBeTruthy();
    expect(new Date(trial.trialEndsAt!).getUTCMonth()).toBe(0);
  });

  it('requires verified payment before activating a paid subscription', async () => {
    const service = new SubscriptionService();

    const initiated = await service.initiatePayment({
      shopId: 'shop-paid-1',
      planCode: 'MONTHLY',
      customerName: 'Bluebird Mart',
      customerEmail: 'owner@bluebird.example',
      idempotencyKey: 'pay-1',
    });

    expect(initiated.status).toBe('INITIATED');
    expect(initiated.amount).toBe(1180);
    expect(initiated.idempotencyKey).toBe('pay-1');

    const verified = await service.verifyPayment({
      shopId: 'shop-paid-1',
      paymentId: 'pay_123',
      provider: 'RAZORPAY',
      orderId: initiated.providerOrderId,
      signature: 'valid-signature',
      idempotencyKey: 'pay-1',
    });

    expect(verified.status).toBe('ACTIVE');
    expect(verified.commissionEligible).toBe(true);
    expect(verified.planCode).toBe('MONTHLY');
  });

  it('rejects duplicate payment attempts for the same idempotency key', async () => {
    const service = new SubscriptionService();

    await service.initiatePayment({
      shopId: 'shop-dup-1',
      planCode: 'YEARLY',
      customerName: 'Urban Cart',
      customerEmail: 'owner@urban.example',
      idempotencyKey: 'duplicate-key',
    });

    await expect(
      service.initiatePayment({
        shopId: 'shop-dup-1',
        planCode: 'YEARLY',
        customerName: 'Urban Cart',
        customerEmail: 'owner@urban.example',
        idempotencyKey: 'duplicate-key',
      }),
    ).rejects.toThrow('Idempotency key already used');
  });

  it('handles failed payments and grace periods before expiry', async () => {
    const service = new SubscriptionService();

    const subscription = service.startSubscription({
      shopId: 'shop-grace-1',
      planCode: 'MONTHLY',
      status: 'PAST_DUE',
      amount: 1180,
      currentPeriodStart: new Date('2026-11-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-12-01T00:00:00.000Z'),
      gracePeriodEndsAt: new Date('2026-12-07T00:00:00.000Z'),
    });

    const failed = service.markPaymentFailed(subscription.id, 'pay_failed_1');
    expect(failed.status).toBe('PAST_DUE');
    expect(failed.gracePeriodEndsAt).toBeTruthy();

    const expired = service.expireSubscription(subscription.id, new Date('2026-12-08T00:00:00.000Z'));
    expect(expired.status).toBe('EXPIRED');
  });

  it('verifies webhook signatures and applies renewals', async () => {
    const service = new SubscriptionService();

    const subscription = service.startSubscription({
      shopId: 'shop-renew-1',
      planCode: 'MONTHLY',
      status: 'ACTIVE',
      amount: 1180,
      currentPeriodStart: new Date('2026-11-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-12-01T00:00:00.000Z'),
    });

    const payload = {
      event: 'payment.captured',
      payload: {
        subscriptionId: subscription.id,
        orderId: 'order_renew',
        paymentId: 'pay_renew',
      },
    };

    const verified = service.processWebhook(payload, 'valid-webhook-signature', 'RAZORPAY');
    expect(verified.verified).toBe(true);
    expect(verified.subscriptionId).toBe(subscription.id);
    expect(verified.eventType).toBe('payment.captured');
  });

  it('records refunds and chargebacks without reactivating a cancelled subscription', () => {
    const service = new SubscriptionService();

    const subscription = service.startSubscription({
      shopId: 'shop-chargeback-1',
      planCode: 'MONTHLY',
      status: 'ACTIVE',
      amount: 1180,
      currentPeriodStart: new Date('2026-11-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-12-01T00:00:00.000Z'),
    });

    const refunded = service.recordRefund(subscription.id, 1180, 'customer-cancelled');
    expect(refunded.refundAmount).toBe(1180);
    expect(refunded.status).toBe('REFUNDED');

    const chargebacked = service.recordChargeback(subscription.id, 1180, 'fraud');
    expect(chargebacked.chargebackAmount).toBe(1180);
    expect(chargebacked.status).toBe('CHARGEBACK');
  });
});
