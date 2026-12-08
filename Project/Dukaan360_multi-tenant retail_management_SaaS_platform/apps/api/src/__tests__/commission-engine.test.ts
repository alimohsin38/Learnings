import { describe, expect, it } from 'vitest';
import { CommissionEngine } from '../services/commission-engine.service.js';

describe('commission engine', () => {
  it('adds a default ₹100 commission per eligible paid subscription month', () => {
    const service = new CommissionEngine();

    const commission = service.computeCommission({
      shopId: 'royal-sweets',
      subAdminId: 'admin-b',
      planCode: 'MONTHLY',
      subscriptionStatus: 'ACTIVE',
      paidMonths: 1,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: true,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 1180,
    });

    expect(commission.amount).toBe(100);
    expect(commission.status).toBe('READY');
    expect(commission.duplicateGuard).toContain('royal-sweets');
  });

  it('does not pay during trial, unpaid, or expired periods', () => {
    const service = new CommissionEngine();

    const trial = service.computeCommission({
      shopId: 'trial-shop',
      subAdminId: 'admin-a',
      planCode: 'MONTHLY',
      subscriptionStatus: 'TRIAL',
      paidMonths: 0,
      isTrial: true,
      isCurrentOwner: true,
      hasPayment: false,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 0,
    });

    const unpaid = service.computeCommission({
      shopId: 'unpaid-shop',
      subAdminId: 'admin-a',
      planCode: 'MONTHLY',
      subscriptionStatus: 'PAST_DUE',
      paidMonths: 0,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: false,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 0,
    });

    const expired = service.computeCommission({
      shopId: 'expired-shop',
      subAdminId: 'admin-a',
      planCode: 'MONTHLY',
      subscriptionStatus: 'EXPIRED',
      paidMonths: 0,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: false,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 0,
    });

    expect(trial.amount).toBe(0);
    expect(unpaid.amount).toBe(0);
    expect(expired.amount).toBe(0);
  });

  it('resumes commission after a new eligible successful renewal', () => {
    const service = new CommissionEngine();

    const first = service.computeCommission({
      shopId: 'renewal-shop',
      subAdminId: 'admin-a',
      planCode: 'MONTHLY',
      subscriptionStatus: 'ACTIVE',
      paidMonths: 1,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: true,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 1180,
    });

    const resumed = service.computeCommission({
      shopId: 'renewal-shop',
      subAdminId: 'admin-a',
      planCode: 'MONTHLY',
      subscriptionStatus: 'ACTIVE',
      paidMonths: 1,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: true,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 1180,
      renewalCycle: 2,
    });

    expect(first.amount).toBe(100);
    expect(resumed.amount).toBe(100);
    expect(resumed.status).toBe('READY');
  });

  it('prevents duplicate accrual and applies transfer attribution rules', () => {
    const service = new CommissionEngine();

    const adminA = service.computeCommission({
      shopId: 'transfer-shop',
      subAdminId: 'admin-a',
      planCode: 'MONTHLY',
      subscriptionStatus: 'ACTIVE',
      paidMonths: 1,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: true,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 1180,
      ownershipTransferedAt: '2026-11-01T00:00:00.000Z',
    });

    const adminB = service.computeCommission({
      shopId: 'transfer-shop',
      subAdminId: 'admin-b',
      planCode: 'MONTHLY',
      subscriptionStatus: 'ACTIVE',
      paidMonths: 1,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: true,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 1180,
      ownershipTransferedAt: '2026-11-04T00:00:00.000Z',
      duplicateCheckKey: 'transfer-shop-admin-b-2026-11-04',
    });

    expect(adminA.amount).toBe(100);
    expect(adminB.amount).toBe(100);

    const duplicate = service.computeCommission({
      shopId: 'transfer-shop',
      subAdminId: 'admin-b',
      planCode: 'MONTHLY',
      subscriptionStatus: 'ACTIVE',
      paidMonths: 1,
      isTrial: false,
      isCurrentOwner: true,
      hasPayment: true,
      refundAmount: 0,
      chargebackAmount: 0,
      amount: 1180,
      ownershipTransferedAt: '2026-11-04T00:00:00.000Z',
      duplicateCheckKey: 'transfer-shop-admin-b-2026-11-04',
    });

    expect(duplicate.amount).toBe(0);
    expect(duplicate.status).toBe('DUPLICATE');
  });

  it('supports refund, chargeback, adjustment and payout approval flows', () => {
    const service = new CommissionEngine();

    const approved = service.recordCommission({
      shopId: 'refund-shop',
      subAdminId: 'admin-a',
      amount: 100,
      status: 'APPROVED',
      period: '2026-11',
    });

    const refund = service.applyAdjustment({
      shopId: 'refund-shop',
      subAdminId: 'admin-a',
      amount: 25,
      type: 'REFUND',
      reason: 'customer refund',
    });

    const chargeback = service.applyAdjustment({
      shopId: 'refund-shop',
      subAdminId: 'admin-a',
      amount: 35,
      type: 'CHARGEBACK',
      reason: 'fraud reversal',
    });

    const payout = service.approvePayout({
      shopId: 'refund-shop',
      subAdminId: 'admin-a',
      amount: approved.amount - refund.amount - chargeback.amount,
      period: '2026-11',
    });

    expect(approved.amount).toBe(100);
    expect(refund.amount).toBe(25);
    expect(chargeback.amount).toBe(35);
    expect(payout.status).toBe('APPROVED');
    expect(payout.amount).toBe(40);
  });
});
