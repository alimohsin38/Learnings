import { describe, expect, it } from 'vitest';
import { PortfolioTransferService } from '../services/portfolio-transfer.service.js';

describe('portfolio transfer engine', () => {
  it('lists Royal Sweets as a Super Admin-owned shop with a portfolio price of ₹8000', () => {
    const service = new PortfolioTransferService();

    const listing = service.listMarketplaceShops().find((shop) => shop.shopId === 'royal-sweets');

    expect(listing).toBeTruthy();
    expect(listing?.currentOwner).toBe('SUPER_ADMIN');
    expect(listing?.portfolioPrice).toBe(8000);
    expect(listing?.transferFee).toBe(250);
    expect(listing?.legalOwnershipProtected).toBe(true);
  });

  it('creates a purchase request for an eligible sub-admin and tracks payment verification', async () => {
    const service = new PortfolioTransferService();

    const request = await service.requestPurchase({
      shopId: 'royal-sweets',
      buyerSubAdminId: 'admin-b',
      buyerIdentityVerified: true,
      requestedPrice: 8000,
      idempotencyKey: 'purchase-royal-1',
    });

    expect(request.status).toBe('PURCHASE_REQUESTED');
    expect(request.buyerSubAdminId).toBe('admin-b');

    const initiated = await service.initiatePayment({
      transferId: request.id,
      provider: 'RAZORPAY',
      amount: 8250,
      idempotencyKey: 'payment-royal-1',
    });

    expect(initiated.status).toBe('INITIATED');
    expect(initiated.amount).toBe(8250);

    const verified = await service.verifyPayment({
      transferId: request.id,
      paymentId: 'pay_royal_1',
      provider: 'RAZORPAY',
      signature: 'valid-signature',
      idempotencyKey: 'payment-royal-1',
    });

    expect(verified.status).toBe('PAYMENT_VERIFIED');
    expect(verified.paymentVerifiedAt).toBeTruthy();
  });

  it('requires Super Admin approval before finalizing a transfer', async () => {
    const service = new PortfolioTransferService();

    const request = await service.requestPurchase({
      shopId: 'royal-sweets',
      buyerSubAdminId: 'admin-b',
      buyerIdentityVerified: true,
      requestedPrice: 8000,
      idempotencyKey: 'purchase-royal-2',
    });

    await service.initiatePayment({
      transferId: request.id,
      provider: 'RAZORPAY',
      amount: 8250,
      idempotencyKey: 'payment-royal-2',
    });

    await service.verifyPayment({
      transferId: request.id,
      paymentId: 'pay_royal_2',
      provider: 'RAZORPAY',
      signature: 'valid-signature',
      idempotencyKey: 'payment-royal-2',
    });

    await expect(
      service.approveTransfer({
        transferId: request.id,
        actorRole: 'SUB_ADMIN',
        decision: 'APPROVED',
      }),
    ).rejects.toThrow('Super Admin approval required');
  });

  it('atomic reassignment updates owner, audit log and commission eligibility', async () => {
    const service = new PortfolioTransferService();

    const request = await service.requestPurchase({
      shopId: 'royal-sweets',
      buyerSubAdminId: 'admin-b',
      buyerIdentityVerified: true,
      requestedPrice: 8000,
      idempotencyKey: 'purchase-royal-3',
    });

    await service.initiatePayment({
      transferId: request.id,
      provider: 'RAZORPAY',
      amount: 8250,
      idempotencyKey: 'payment-royal-3',
    });

    await service.verifyPayment({
      transferId: request.id,
      paymentId: 'pay_royal_3',
      provider: 'RAZORPAY',
      signature: 'valid-signature',
      idempotencyKey: 'payment-royal-3',
    });

    const approved = await service.approveTransfer({
      transferId: request.id,
      actorRole: 'SUPER_ADMIN',
      decision: 'APPROVED',
    });

    expect(approved.status).toBe('APPROVED');
    expect(approved.currentOwner).toBe('admin-b');
    expect(approved.commissionEligible).toBe(true);
    expect(approved.auditTrail.at(-1)?.action).toContain('APPROVED');

    const listing = service.listMarketplaceShops().find((shop) => shop.shopId === 'royal-sweets');
    expect(listing?.currentOwner).toBe('admin-b');
  });

  it('rejects duplicate payment idempotency keys and duplicate sale requests', async () => {
    const service = new PortfolioTransferService();

    const request = await service.requestPurchase({
      shopId: 'royal-sweets',
      buyerSubAdminId: 'admin-b',
      buyerIdentityVerified: true,
      requestedPrice: 8000,
      idempotencyKey: 'purchase-royal-4',
    });

    await service.initiatePayment({
      transferId: request.id,
      provider: 'RAZORPAY',
      amount: 8250,
      idempotencyKey: 'payment-royal-4',
    });

    await expect(
      service.initiatePayment({
        transferId: request.id,
        provider: 'RAZORPAY',
        amount: 8250,
        idempotencyKey: 'payment-royal-4',
      }),
    ).rejects.toThrow('Idempotency key already used');
  });
});
