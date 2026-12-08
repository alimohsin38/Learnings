import type { Request, Response } from 'express';
import { accountingEngine } from '../services/accounting-engine.service.js';

export class AccountingController {
  constructor(private readonly service = accountingEngine) {}

  getTrialBalance = (req: Request, res: Response) => {
    const year = String(req.params.financialYear ?? '2026-2027');
    res.status(200).json({ success: true, data: this.service.getTrialBalance(year) });
  };

  getProfitAndLoss = (req: Request, res: Response) => {
    const year = String(req.params.financialYear ?? '2026-2027');
    res.status(200).json({ success: true, data: this.service.getProfitAndLoss(year) });
  };

  getBalanceSheet = (req: Request, res: Response) => {
    const year = String(req.params.financialYear ?? '2026-2027');
    res.status(200).json({ success: true, data: this.service.getBalanceSheet(year) });
  };

  getCashFlow = (req: Request, res: Response) => {
    const year = String(req.params.financialYear ?? '2026-2027');
    res.status(200).json({ success: true, data: this.service.getCashFlow(year) });
  };

  getInventoryValuation = (_req: Request, res: Response) => {
    res.status(200).json({ success: true, data: this.service.getInventoryValuation('default', '2026-2027') });
  };

  exportExcel = (req: Request, res: Response) => {
    const year = String(req.params.financialYear ?? '2026-2027');
    res.status(200).json({ success: true, data: this.service.exportExcelReport(year) });
  };
}
