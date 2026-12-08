export type TransferStatus =
  | 'PURCHASE_REQUESTED'
  | 'PAYMENT_INITIATED'
  | 'PAYMENT_VERIFIED'
  | 'PENDING_SUPER_ADMIN_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentStatus = 'NOT_INITIATED' | 'INITIATED' | 'VERIFIED' | 'FAILED';

export type MarketListing = {
  shopId: string;
  shopName: string;
  category: string;
  currentOwner: string;
  status: 'AVAILABLE' | 'TRANSFER_PENDING' | 'REASSIGNED';
  portfolioPrice: number;
  transferFee: number;
  commissionEligible: boolean;
  legalOwnershipProtected: boolean;
  notes: string;
};

export type AuditEntry = {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
};

export type TransferRequest = {
  id: string;
  shopId: string;
  shopName: string;
  sellerOwnerId: string;
  buyerSubAdminId: string;
  requestedPrice: number;
  transferFee: number;
  currentOwner: string;
  status: TransferStatus;
  buyerIdentityVerified: boolean;
  paymentStatus: PaymentStatus;
  paymentVerifiedAt?: string;
  commissionEligible: boolean;
  amountPaid?: number;
  createdAt: string;
  updatedAt: string;
  auditTrail: AuditEntry[];
  timeline: Array<{ id: string; timestamp: string; status: TransferStatus; note: string }>;
};

export type PaymentAttempt = {
  id: string;
  transferId: string;
  provider: 'RAZORPAY' | 'CASHFREE';
  amount: number;
  status: 'INITIATED' | 'VERIFIED' | 'FAILED';
  idempotencyKey: string;
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
};

export type ShopVisitRequest = {
  id: string;
  shopId: string;
  shopName: string;
  requestedBy: string;
  shopkeeperId: string;
  proposedDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
};

const toIso = (date: Date) => date.toISOString();

const validRazorpaySignature = (signature: string) => signature === 'valid-signature';

export class PortfolioTransferService {
  private readonly listings = new Map<string, MarketListing>([
    [
      'royal-sweets',
      {
        shopId: 'royal-sweets',
        shopName: 'Royal Sweets',
        category: 'Food & Catering',
        currentOwner: 'SUPER_ADMIN',
        status: 'AVAILABLE',
        portfolioPrice: 8000,
        transferFee: 250,
        commissionEligible: false,
        legalOwnershipProtected: true,
        notes: 'Current owner is Super Admin. Buyer is Admin B. Legal ownership, GST and historical records remain with the existing shopkeeper entity and are not auto-transferred.',
      },
    ],
    [
      'bluebird-mart',
      {
        shopId: 'bluebird-mart',
        shopName: 'Bluebird Mart',
        category: 'Electronics',
        currentOwner: 'admin-a',
        status: 'AVAILABLE',
        portfolioPrice: 12000,
        transferFee: 400,
        commissionEligible: true,
        legalOwnershipProtected: true,
        notes: 'Seller portfolio is managed by Admin A. Payment is collected separately from legal ownership records.',
      },
    ],
  ]);

  private readonly transferRequests = new Map<string, TransferRequest>();
  private readonly paymentAttempts = new Map<string, PaymentAttempt>();
  private readonly idempotencyKeys = new Map<string, string>();
  private readonly visitRequests = new Map<string, ShopVisitRequest>();

  listMarketplaceShops(): MarketListing[] {
    return [...this.listings.values()].map((listing) => ({ ...listing }));
  }

  getTransferById(transferId: string) {
    return this.transferRequests.get(transferId);
  }

  async requestPurchase(params: {
    shopId: string;
    buyerSubAdminId: string;
    buyerIdentityVerified: boolean;
    requestedPrice: number;
    idempotencyKey: string;
  }): Promise<TransferRequest> {
    if (this.idempotencyKeys.has(params.idempotencyKey)) {
      throw new Error('Idempotency key already used');
    }

    const listing = this.listings.get(params.shopId);
    if (!listing) {
      throw new Error('Shop not found for purchase');
    }

    if (listing.currentOwner === params.buyerSubAdminId) {
      throw new Error('Buyer already owns this shop');
    }

    const now = new Date();
    const transferId = `transfer-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    const request: TransferRequest = {
      id: transferId,
      shopId: params.shopId,
      shopName: listing.shopName,
      sellerOwnerId: listing.currentOwner,
      buyerSubAdminId: params.buyerSubAdminId,
      requestedPrice: params.requestedPrice,
      transferFee: listing.transferFee,
      currentOwner: listing.currentOwner,
      status: 'PURCHASE_REQUESTED',
      buyerIdentityVerified: params.buyerIdentityVerified,
      paymentStatus: 'NOT_INITIATED',
      commissionEligible: false,
      createdAt: toIso(now),
      updatedAt: toIso(now),
      auditTrail: [
        {
          id: `audit-${Date.now()}`,
          timestamp: toIso(now),
          actor: params.buyerSubAdminId,
          action: 'PURCHASE_REQUESTED',
          details: `Buyer requested purchase of ${listing.shopName} at ₹${params.requestedPrice}.`,
        },
      ],
      timeline: [
        {
          id: `timeline-${Date.now()}`,
          timestamp: toIso(now),
          status: 'PURCHASE_REQUESTED',
          note: `Purchase request initiated for ${listing.shopName}.`,
        },
      ],
    };

    this.transferRequests.set(transferId, request);
    this.idempotencyKeys.set(params.idempotencyKey, transferId);
    return { ...request, auditTrail: [...request.auditTrail], timeline: [...request.timeline] };
  }

  async requestSale(params: {
    shopId: string;
    sellerSubAdminId: string;
    buyerSubAdminId: string;
    salePrice: number;
    buyerIdentityVerified: boolean;
    idempotencyKey: string;
  }): Promise<TransferRequest> {
    if (this.idempotencyKeys.has(params.idempotencyKey)) {
      throw new Error('Idempotency key already used');
    }

    const listing = this.listings.get(params.shopId);
    if (!listing) {
      throw new Error('Shop not found');
    }

    if (listing.currentOwner !== params.sellerSubAdminId) {
      throw new Error('The seller is not the current owner');
    }

    const now = new Date();
    const transferId = `transfer-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    const request: TransferRequest = {
      id: transferId,
      shopId: params.shopId,
      shopName: listing.shopName,
      sellerOwnerId: params.sellerSubAdminId,
      buyerSubAdminId: params.buyerSubAdminId,
      requestedPrice: params.salePrice,
      transferFee: listing.transferFee,
      currentOwner: listing.currentOwner,
      status: 'PURCHASE_REQUESTED',
      buyerIdentityVerified: params.buyerIdentityVerified,
      paymentStatus: 'NOT_INITIATED',
      commissionEligible: false,
      createdAt: toIso(now),
      updatedAt: toIso(now),
      auditTrail: [
        {
          id: `audit-${Date.now()}`,
          timestamp: toIso(now),
          actor: params.sellerSubAdminId,
          action: 'SALE_REQUESTED',
          details: `${params.sellerSubAdminId} requested to sell ${listing.shopName} to ${params.buyerSubAdminId}.`,
        },
      ],
      timeline: [
        {
          id: `timeline-${Date.now()}`,
          timestamp: toIso(now),
          status: 'PURCHASE_REQUESTED',
          note: `${listing.shopName} sale request submitted and awaiting Super Admin approval.`,
        },
      ],
    };

    this.transferRequests.set(transferId, request);
    this.idempotencyKeys.set(params.idempotencyKey, transferId);
    return { ...request, auditTrail: [...request.auditTrail], timeline: [...request.timeline] };
  }

  async initiatePayment(params: {
    transferId: string;
    provider: 'RAZORPAY' | 'CASHFREE';
    amount: number;
    idempotencyKey: string;
  }): Promise<PaymentAttempt> {
    if (this.idempotencyKeys.has(params.idempotencyKey)) {
      throw new Error('Idempotency key already used');
    }

    const transfer = this.transferRequests.get(params.transferId);
    if (!transfer) {
      throw new Error('Transfer request not found');
    }

    const attempt: PaymentAttempt = {
      id: `payment-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      transferId: params.transferId,
      provider: params.provider,
      amount: params.amount,
      status: 'INITIATED',
      idempotencyKey: params.idempotencyKey,
      createdAt: toIso(new Date()),
      updatedAt: toIso(new Date()),
    };

    transfer.status = 'PAYMENT_INITIATED';
    transfer.paymentStatus = 'INITIATED';
    transfer.amountPaid = params.amount;
    transfer.updatedAt = toIso(new Date());
    transfer.auditTrail.push({
      id: `audit-${Date.now()}`,
      timestamp: toIso(new Date()),
      actor: 'SYSTEM',
      action: 'PAYMENT_INITIATED',
      details: `Payment initiated for ${transfer.shopName} via ${params.provider}.`,
    });
    transfer.timeline.push({
      id: `timeline-${Date.now()}`,
      timestamp: toIso(new Date()),
      status: 'PAYMENT_INITIATED',
      note: `Payment initiated. Amount: ₹${params.amount}.`,
    });

    this.paymentAttempts.set(attempt.id, attempt);
    this.idempotencyKeys.set(params.idempotencyKey, params.transferId);
    return { ...attempt };
  }

  async verifyPayment(params: {
    transferId: string;
    paymentId: string;
    provider: 'RAZORPAY' | 'CASHFREE';
    signature: string;
    idempotencyKey: string;
  }): Promise<TransferRequest> {
    const transfer = this.transferRequests.get(params.transferId);
    if (!transfer) {
      throw new Error('Transfer request not found');
    }

    const payment = [...this.paymentAttempts.values()].find(
      (attempt) => attempt.transferId === params.transferId && attempt.idempotencyKey === params.idempotencyKey,
    );

    if (!payment) {
      throw new Error('Payment not found');
    }

    if (params.provider === 'RAZORPAY' && !validRazorpaySignature(params.signature)) {
      throw new Error('Invalid payment signature');
    }

    payment.status = 'VERIFIED';
    payment.paymentId = params.paymentId;
    payment.updatedAt = toIso(new Date());

    transfer.status = 'PAYMENT_VERIFIED';
    transfer.paymentStatus = 'VERIFIED';
    transfer.paymentVerifiedAt = toIso(new Date());
    transfer.updatedAt = toIso(new Date());
    transfer.auditTrail.push({
      id: `audit-${Date.now()}`,
      timestamp: toIso(new Date()),
      actor: 'PAYMENT_GATEWAY',
      action: 'PAYMENT_VERIFIED',
      details: `Payment ${params.paymentId} verified for ${transfer.shopName}.`,
    });
    transfer.timeline.push({
      id: `timeline-${Date.now()}`,
      timestamp: toIso(new Date()),
      status: 'PAYMENT_VERIFIED',
      note: `Payment verified and awaiting Super Admin approval.`,
    });

    return { ...transfer, auditTrail: [...transfer.auditTrail], timeline: [...transfer.timeline] };
  }

  async approveTransfer(params: {
    transferId: string;
    actorRole: 'SUPER_ADMIN' | 'SUB_ADMIN';
    decision: 'APPROVED' | 'REJECTED';
    note?: string;
  }): Promise<TransferRequest> {
    if (params.actorRole !== 'SUPER_ADMIN') {
      throw new Error('Super Admin approval required');
    }

    const transfer = this.transferRequests.get(params.transferId);
    if (!transfer) {
      throw new Error('Transfer request not found');
    }

    if (transfer.status !== 'PAYMENT_VERIFIED') {
      throw new Error('Transfer must be payment verified before approval');
    }

    const now = new Date();
    const listing = this.listings.get(transfer.shopId);
    if (!listing) {
      throw new Error('Marketplace listing not found');
    }

    if (params.decision === 'APPROVED') {
      listing.currentOwner = transfer.buyerSubAdminId;
      listing.status = 'REASSIGNED';
      listing.commissionEligible = true;

      transfer.status = 'APPROVED';
      transfer.currentOwner = transfer.buyerSubAdminId;
      transfer.commissionEligible = true;
      transfer.updatedAt = toIso(now);
      transfer.auditTrail.push({
        id: `audit-${Date.now()}`,
        timestamp: toIso(now),
        actor: 'SUPER_ADMIN',
        action: 'APPROVED',
        details: `${transfer.shopName} reassigned from ${transfer.sellerOwnerId} to ${transfer.buyerSubAdminId}. ${params.note ?? 'Approved after payment verification.'}`,
      });
      transfer.timeline.push({
        id: `timeline-${Date.now()}`,
        timestamp: toIso(now),
        status: 'APPROVED',
        note: `Super Admin approved the transfer and reassigned the shop to ${transfer.buyerSubAdminId}.`,
      });
    } else {
      transfer.status = 'REJECTED';
      transfer.updatedAt = toIso(now);
      transfer.auditTrail.push({
        id: `audit-${Date.now()}`,
        timestamp: toIso(now),
        actor: 'SUPER_ADMIN',
        action: 'REJECTED',
        details: params.note ?? 'Transfer rejected by Super Admin.',
      });
      transfer.timeline.push({
        id: `timeline-${Date.now()}`,
        timestamp: toIso(now),
        status: 'REJECTED',
        note: 'Super Admin rejected the transfer request.',
      });
    }

    return { ...transfer, auditTrail: [...transfer.auditTrail], timeline: [...transfer.timeline] };
  }

  async cancelTransfer(transferId: string, actorRole: 'SUPER_ADMIN' | 'SUB_ADMIN') {
    const transfer = this.transferRequests.get(transferId);
    if (!transfer) {
      throw new Error('Transfer request not found');
    }

    transfer.status = 'CANCELLED';
    transfer.updatedAt = toIso(new Date());
    transfer.auditTrail.push({
      id: `audit-${Date.now()}`,
      timestamp: toIso(new Date()),
      actor: actorRole,
      action: 'CANCELLED',
      details: `Transfer cancelled by ${actorRole}.`,
    });
    return { ...transfer, auditTrail: [...transfer.auditTrail] };
  }

  async requestShopVisit(params: {
    shopId: string;
    requestedBy: string;
    shopkeeperId: string;
    proposedDate: string;
    idempotencyKey: string;
  }): Promise<ShopVisitRequest> {
    if (this.idempotencyKeys.has(params.idempotencyKey)) {
      throw new Error('Idempotency key already used');
    }

    const listing = this.listings.get(params.shopId);
    if (!listing) {
      throw new Error('Shop not found');
    }

    const visit: ShopVisitRequest = {
      id: `visit-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      shopId: params.shopId,
      shopName: listing.shopName,
      requestedBy: params.requestedBy,
      shopkeeperId: params.shopkeeperId,
      proposedDate: params.proposedDate,
      status: 'PENDING',
      createdAt: toIso(new Date()),
    };

    this.visitRequests.set(visit.id, visit);
    this.idempotencyKeys.set(params.idempotencyKey, visit.id);
    return { ...visit };
  }

  async approveVisit(visitId: string, actorRole: 'SUPER_ADMIN' | 'SUB_ADMIN') {
    if (actorRole !== 'SUPER_ADMIN') {
      throw new Error('Super Admin approval required for shop visits');
    }

    const visit = this.visitRequests.get(visitId);
    if (!visit) {
      throw new Error('Visit request not found');
    }

    visit.status = 'APPROVED';
    return { ...visit };
  }

  getTransferTimeline(transferId: string) {
    const transfer = this.transferRequests.get(transferId);
    if (!transfer) {
      throw new Error('Transfer request not found');
    }
    return transfer.timeline;
  }

  getAuditTrail(transferId: string) {
    const transfer = this.transferRequests.get(transferId);
    if (!transfer) {
      throw new Error('Transfer request not found');
    }
    return transfer.auditTrail;
  }
}

export const portfolioTransferService = new PortfolioTransferService();
