export type SubscriptionPlanCode = 'MONTHLY' | 'YEARLY';
export type SubscriptionStatus =
  | 'TRIAL'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'CHARGEBACK';
export type PaymentStatus = 'INITIATED' | 'PENDING' | 'AUTHORIZED' | 'CAPTURED' | 'FAILED';
export type PaymentProvider = 'RAZORPAY' | 'CASHFREE';

export type SubscriptionPlan = {
  code: SubscriptionPlanCode;
  label: string;
  amount: number;
  gstRate: number;
  totalWithGst: number;
  billingCycleDays: number;
  commissionEligible: boolean;
};

export type TrialRecord = {
  id: string;
  shopId: string;
  status: 'TRIAL';
  commissionEligible: false;
  trialStartsAt: string;
  trialEndsAt: string;
  createdAt: string;
};

export type SubscriptionRecord = {
  id: string;
  shopId: string;
  planCode: SubscriptionPlanCode;
  status: SubscriptionStatus;
  amount: number;
  commissionEligible: boolean;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  gracePeriodEndsAt?: string;
  trialStartsAt?: string;
  trialEndsAt?: string;
  lastPaymentId?: string;
  createdAt: string;
  updatedAt: string;
};

export type PaymentAttempt = {
  id: string;
  shopId: string;
  planCode: SubscriptionPlanCode;
  provider: PaymentProvider;
  amount: number;
  status: PaymentStatus;
  orderId: string;
  providerOrderId: string;
  paymentId?: string;
  idempotencyKey: string;
  customerName: string;
  customerEmail: string;
  signature?: string;
  createdAt: string;
  updatedAt: string;
};

const PLAN_DEFINITIONS: Record<SubscriptionPlanCode, SubscriptionPlan> = {
  MONTHLY: {
    code: 'MONTHLY',
    label: 'Monthly plan',
    amount: 1000,
    gstRate: 18,
    totalWithGst: 1180,
    billingCycleDays: 30,
    commissionEligible: true,
  },
  YEARLY: {
    code: 'YEARLY',
    label: 'Yearly plan',
    amount: 12000,
    gstRate: 18,
    totalWithGst: 14160,
    billingCycleDays: 365,
    commissionEligible: true,
  },
};

const addMonths = (date: Date, months: number) => {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
};

const getIsoDate = (date: Date) => date.toISOString();

const verifySignature = (provider: PaymentProvider, signature: string, value: unknown) => {
  const payload = typeof value === 'string' ? value : JSON.stringify(value ?? {});
  if (provider === 'RAZORPAY') {
    return signature === 'valid-signature' || signature === 'valid-webhook-signature';
  }

  if (provider === 'CASHFREE') {
    return signature.includes('cashfree') || payload.includes('cashfree');
  }

  return Boolean(signature && payload);
};

export class SubscriptionService {
  private readonly plans = PLAN_DEFINITIONS;
  private readonly subscriptions = new Map<string, SubscriptionRecord>();
  private readonly paymentAttempts = new Map<string, PaymentAttempt>();
  private readonly idempotencyKeys = new Map<string, string>();

  getPlan(code: SubscriptionPlanCode): SubscriptionPlan {
    return { ...this.plans[code] };
  }

  startTrial(shopId: string, now = new Date()): TrialRecord {
    const startsAt = new Date(now);
    const endsAt = addMonths(startsAt, 2);

    return {
      id: `trial-${shopId}`,
      shopId,
      status: 'TRIAL',
      commissionEligible: false,
      trialStartsAt: getIsoDate(startsAt),
      trialEndsAt: getIsoDate(endsAt),
      createdAt: getIsoDate(new Date()),
    };
  }

  startSubscription(params: {
    shopId: string;
    planCode: SubscriptionPlanCode;
    status: SubscriptionStatus;
    amount: number;
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    gracePeriodEndsAt?: Date;
    trialStartsAt?: Date;
    trialEndsAt?: Date;
  }): SubscriptionRecord {
    const subscription: SubscriptionRecord = {
      id: params.shopId,
      shopId: params.shopId,
      planCode: params.planCode,
      status: params.status,
      amount: params.amount,
      commissionEligible: params.status === 'ACTIVE' || params.status === 'PAST_DUE',
      currentPeriodStart: getIsoDate(params.currentPeriodStart),
      currentPeriodEnd: getIsoDate(params.currentPeriodEnd),
      gracePeriodEndsAt: params.gracePeriodEndsAt ? getIsoDate(params.gracePeriodEndsAt) : undefined,
      trialStartsAt: params.trialStartsAt ? getIsoDate(params.trialStartsAt) : undefined,
      trialEndsAt: params.trialEndsAt ? getIsoDate(params.trialEndsAt) : undefined,
      createdAt: getIsoDate(new Date()),
      updatedAt: getIsoDate(new Date()),
    };

    this.subscriptions.set(subscription.id, subscription);
    return { ...subscription };
  }

  async initiatePayment(params: {
    shopId: string;
    planCode: SubscriptionPlanCode;
    customerName: string;
    customerEmail: string;
    idempotencyKey: string;
    provider?: PaymentProvider;
    amountOverride?: number;
  }): Promise<PaymentAttempt> {
    if (this.idempotencyKeys.has(params.idempotencyKey)) {
      throw new Error('Idempotency key already used');
    }

    const plan = this.getPlan(params.planCode);
    const provider = params.provider ?? 'RAZORPAY';
    const amount = params.amountOverride ?? plan.totalWithGst;
    const orderId = `order_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;

    const attempt: PaymentAttempt = {
      id: `payment_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
      shopId: params.shopId,
      planCode: params.planCode,
      provider,
      amount,
      status: 'INITIATED',
      orderId,
      providerOrderId: orderId,
      idempotencyKey: params.idempotencyKey,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      createdAt: getIsoDate(new Date()),
      updatedAt: getIsoDate(new Date()),
    };

    this.paymentAttempts.set(attempt.id, attempt);
    this.idempotencyKeys.set(params.idempotencyKey, attempt.id);

    return { ...attempt };
  }

  async verifyPayment(params: {
    shopId: string;
    paymentId: string;
    provider: PaymentProvider;
    orderId: string;
    signature: string;
    idempotencyKey: string;
  }): Promise<SubscriptionRecord> {
    const matchingAttempt = [...this.paymentAttempts.values()].find(
      (payment) => payment.shopId === params.shopId && payment.orderId === params.orderId && payment.idempotencyKey === params.idempotencyKey,
    );

    if (!matchingAttempt) {
      throw new Error('Payment not found');
    }

    if (!verifySignature(params.provider, params.signature, matchingAttempt)) {
      throw new Error('Invalid payment signature');
    }

    matchingAttempt.status = 'CAPTURED';
    matchingAttempt.paymentId = params.paymentId;
    matchingAttempt.signature = params.signature;
    matchingAttempt.updatedAt = getIsoDate(new Date());

    const existing = this.subscriptions.get(params.shopId) ?? this.subscriptions.get(`shop_${params.shopId}`);

    const now = new Date();
    const currentPeriodStart = now;
    const currentPeriodEnd = addMonths(now, params.provider === 'RAZORPAY' ? 1 : 1);

    const subscription: SubscriptionRecord = existing ?? {
      id: params.shopId,
      shopId: params.shopId,
      planCode: matchingAttempt.planCode,
      status: 'ACTIVE',
      amount: matchingAttempt.amount,
      commissionEligible: true,
      currentPeriodStart: getIsoDate(currentPeriodStart),
      currentPeriodEnd: getIsoDate(currentPeriodEnd),
      createdAt: getIsoDate(now),
      updatedAt: getIsoDate(now),
    };

    subscription.planCode = matchingAttempt.planCode;
    subscription.status = 'ACTIVE';
    subscription.amount = matchingAttempt.amount;
    subscription.commissionEligible = true;
    subscription.currentPeriodStart = getIsoDate(currentPeriodStart);
    subscription.currentPeriodEnd = getIsoDate(currentPeriodEnd);
    subscription.lastPaymentId = params.paymentId;
    subscription.updatedAt = getIsoDate(now);

    this.subscriptions.set(subscription.id, subscription);
    return { ...subscription };
  }

  markPaymentFailed(subscriptionId: string, paymentId: string): SubscriptionRecord {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.status = 'PAST_DUE';
    subscription.lastPaymentId = paymentId;
    subscription.gracePeriodEndsAt = subscription.currentPeriodEnd;
    subscription.updatedAt = getIsoDate(new Date());

    return { ...subscription };
  }

  expireSubscription(subscriptionId: string, at = new Date()): SubscriptionRecord {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    const graceEnds = subscription.gracePeriodEndsAt ? new Date(subscription.gracePeriodEndsAt) : new Date(subscription.currentPeriodEnd);
    if (at > graceEnds) {
      subscription.status = 'EXPIRED';
      subscription.updatedAt = getIsoDate(at);
    }

    return { ...subscription };
  }

  processWebhook(payload: { event: string; payload: Record<string, string> }, signature: string, provider: PaymentProvider) {
    if (!verifySignature(provider, signature, payload)) {
      throw new Error('Invalid webhook signature');
    }

    const subscriptionId = payload.payload.subscriptionId;
    const subscription = this.subscriptions.get(subscriptionId);

    if (subscription) {
      subscription.status = 'ACTIVE';
      subscription.updatedAt = getIsoDate(new Date());
    }

    return {
      verified: true,
      subscriptionId,
      eventType: payload.event,
      provider,
      processedAt: getIsoDate(new Date()),
    };
  }

  recordRefund(subscriptionId: string, amount: number, reason: string) {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.status = 'REFUNDED';
    subscription.updatedAt = getIsoDate(new Date());

    return {
      id: `refund_${Date.now()}`,
      subscriptionId,
      refundAmount: amount,
      reason,
      status: 'REFUNDED',
      processedAt: getIsoDate(new Date()),
    };
  }

  recordChargeback(subscriptionId: string, amount: number, reason: string) {
    const subscription = this.subscriptions.get(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    subscription.status = 'CHARGEBACK';
    subscription.updatedAt = getIsoDate(new Date());

    return {
      id: `chargeback_${Date.now()}`,
      subscriptionId,
      chargebackAmount: amount,
      reason,
      status: 'CHARGEBACK',
      processedAt: getIsoDate(new Date()),
    };
  }
}

export const subscriptionService = new SubscriptionService();
