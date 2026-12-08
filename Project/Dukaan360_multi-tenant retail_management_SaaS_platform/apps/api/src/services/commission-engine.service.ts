export type CommissionMode = 'FIXED' | 'PERCENTAGE';
export type CommissionStatus = 'READY' | 'DUPLICATE' | 'PENDING' | 'REJECTED';
export type CommissionAdjustmentType = 'REFUND' | 'CHARGEBACK' | 'ADJUSTMENT';
export type SubscriptionLifecycleStatus = 'TRIAL' | 'ACTIVE' | 'PAST_DUE' | 'EXPIRED' | 'CANCELLED';

export type CommissionInput = {
  shopId: string;
  subAdminId: string;
  planCode: 'MONTHLY' | 'YEARLY';
  subscriptionStatus: SubscriptionLifecycleStatus;
  paidMonths: number;
  isTrial: boolean;
  isCurrentOwner: boolean;
  hasPayment: boolean;
  refundAmount?: number;
  chargebackAmount?: number;
  amount?: number;
  renewalCycle?: number;
  ownershipTransferedAt?: string;
  duplicateCheckKey?: string;
  mode?: CommissionMode;
  percentageRate?: number;
  fixedAmount?: number;
};

export type CommissionResult = {
  shopId: string;
  subAdminId: string;
  amount: number;
  status: CommissionStatus;
  mode: CommissionMode;
  duplicateGuard: string;
  periodKey: string;
  notes: string[];
};

export type CommissionLedgerEntry = {
  id: string;
  shopId: string;
  subAdminId: string;
  amount: number;
  status: 'APPROVED' | 'PENDING' | 'PAID' | 'REJECTED';
  period: string;
  source: 'SUBSCRIPTION' | 'ADJUSTMENT';
  createdAt: string;
};

export type PayoutApproval = {
  id: string;
  shopId: string;
  subAdminId: string;
  amount: number;
  status: 'APPROVED' | 'PENDING';
  period: string;
  createdAt: string;
};

const DEFAULT_FIXED_AMOUNT = 100;
const DEFAULT_PERCENTAGE_RATE = 0.08;

export class CommissionEngine {
  private readonly accrualKeys = new Set<string>();
  private readonly ledgers = new Map<string, CommissionLedgerEntry>();
  private readonly payouts = new Map<string, PayoutApproval>();

  private buildDuplicateKey(input: CommissionInput) {
    const transferDate = input.ownershipTransferedAt
      ? new Date(input.ownershipTransferedAt).toISOString().slice(0, 10)
      : 'na';

    return input.duplicateCheckKey ?? `${input.shopId}:${input.subAdminId}:${transferDate}:${input.planCode}:${input.subscriptionStatus}:${input.renewalCycle ?? 1}`;
  }

  computeCommission(input: CommissionInput): CommissionResult {
    const duplicateKey = this.buildDuplicateKey(input);
    const duplicate =
      this.accrualKeys.has(duplicateKey) ||
      (input.duplicateCheckKey ? this.accrualKeys.has(input.duplicateCheckKey) : false);
    if (duplicate) {
      return {
        shopId: input.shopId,
        subAdminId: input.subAdminId,
        amount: 0,
        status: 'DUPLICATE',
        mode: input.mode ?? 'FIXED',
        duplicateGuard: duplicateKey,
        periodKey: `${input.shopId}-${input.subAdminId}-${input.planCode}`,
        notes: ['Duplicate commission accrual prevented.'],
      };
    }

    const shouldPay =
      input.subscriptionStatus === 'ACTIVE' &&
      !input.isTrial &&
      input.isCurrentOwner &&
      input.hasPayment &&
      (input.amount ?? 0) > 0 &&
      !input.refundAmount &&
      !input.chargebackAmount;

    if (!shouldPay) {
      this.accrualKeys.add(duplicateKey);
      return {
        shopId: input.shopId,
        subAdminId: input.subAdminId,
        amount: 0,
        status: 'PENDING',
        mode: input.mode ?? 'FIXED',
        duplicateGuard: duplicateKey,
        periodKey: `${input.shopId}-${input.subAdminId}-${input.planCode}`,
        notes: ['No eligible commission for this period.'],
      };
    }

    const mode = input.mode ?? 'FIXED';
    const fixedAmount = input.fixedAmount ?? DEFAULT_FIXED_AMOUNT;
    const percentageRate = input.percentageRate ?? DEFAULT_PERCENTAGE_RATE;
    const computedAmount = mode === 'PERCENTAGE' ? Number(((input.amount ?? 0) * percentageRate).toFixed(2)) : fixedAmount;

    const result: CommissionResult = {
      shopId: input.shopId,
      subAdminId: input.subAdminId,
      amount: computedAmount,
      status: 'READY',
      mode,
      duplicateGuard: duplicateKey,
      periodKey: `${input.shopId}-${input.subAdminId}-${input.planCode}-${input.renewalCycle ?? 1}`,
      notes: ['Eligible commission calculated for the current approved portfolio owner.'],
    };

    this.accrualKeys.add(duplicateKey);
    if (input.duplicateCheckKey) {
      this.accrualKeys.add(input.duplicateCheckKey);
    }
    return result;
  }

  recordCommission(params: {
    shopId: string;
    subAdminId: string;
    amount: number;
    status: 'APPROVED' | 'PENDING' | 'PAID' | 'REJECTED';
    period: string;
  }): CommissionLedgerEntry {
    const id = `commission-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    const entry: CommissionLedgerEntry = {
      id,
      shopId: params.shopId,
      subAdminId: params.subAdminId,
      amount: params.amount,
      status: params.status,
      period: params.period,
      source: 'SUBSCRIPTION',
      createdAt: new Date().toISOString(),
    };

    this.ledgers.set(id, entry);
    return { ...entry };
  }

  applyAdjustment(params: {
    shopId: string;
    subAdminId: string;
    amount: number;
    type: CommissionAdjustmentType;
    reason: string;
  }) {
    const id = `adjustment-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    return {
      id,
      shopId: params.shopId,
      subAdminId: params.subAdminId,
      amount: params.amount,
      type: params.type,
      reason: params.reason,
      createdAt: new Date().toISOString(),
    };
  }

  approvePayout(params: {
    shopId: string;
    subAdminId: string;
    amount: number;
    period: string;
  }): PayoutApproval {
    const payout: PayoutApproval = {
      id: `payout-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      shopId: params.shopId,
      subAdminId: params.subAdminId,
      amount: params.amount,
      status: 'APPROVED',
      period: params.period,
      createdAt: new Date().toISOString(),
    };

    this.payouts.set(payout.id, payout);
    return { ...payout };
  }
}

export const commissionEngine = new CommissionEngine();
