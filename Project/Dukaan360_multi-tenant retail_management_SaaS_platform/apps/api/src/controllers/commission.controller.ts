import type { Request, Response } from 'express';
import { commissionEngine } from '../services/commission-engine.service.js';

export class CommissionController {
  constructor(private readonly service = commissionEngine) {}

  compute = async (req: Request, res: Response) => {
    try {
      const result = this.service.computeCommission({
        shopId: req.body.shopId,
        subAdminId: req.body.subAdminId,
        planCode: req.body.planCode,
        subscriptionStatus: req.body.subscriptionStatus,
        paidMonths: Number(req.body.paidMonths ?? 0),
        isTrial: Boolean(req.body.isTrial),
        isCurrentOwner: Boolean(req.body.isCurrentOwner),
        hasPayment: Boolean(req.body.hasPayment),
        refundAmount: Number(req.body.refundAmount ?? 0),
        chargebackAmount: Number(req.body.chargebackAmount ?? 0),
        amount: Number(req.body.amount ?? 0),
        renewalCycle: Number(req.body.renewalCycle ?? 1),
        ownershipTransferedAt: req.body.ownershipTransferedAt,
        duplicateCheckKey: req.body.duplicateCheckKey,
        mode: req.body.mode,
        percentageRate: Number(req.body.percentageRate ?? 0.08),
        fixedAmount: Number(req.body.fixedAmount ?? 100),
      });

      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Commission compute failed';
      res.status(400).json({ success: false, message });
    }
  };

  ledger = (_req: Request, res: Response) => {
    const sample = [
      { id: 'COM-1001', shop: 'Bluebird Mart', subAdmin: 'Admin A', amount: 100, status: 'PAID', period: '2026-11', source: 'SUBSCRIPTION' },
      { id: 'COM-1002', shop: 'Royal Sweets', subAdmin: 'Admin B', amount: 100, status: 'APPROVED', period: '2026-11', source: 'SUBSCRIPTION' },
    ];

    res.status(200).json({ success: true, data: sample });
  };

  payout = async (req: Request, res: Response) => {
    try {
      const result = this.service.approvePayout({
        shopId: req.body.shopId,
        subAdminId: req.body.subAdminId,
        amount: Number(req.body.amount ?? 0),
        period: req.body.period,
      });

      res.status(200).json({ success: true, data: result, message: 'Payout approved' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payout approval failed';
      res.status(400).json({ success: false, message });
    }
  };
}
