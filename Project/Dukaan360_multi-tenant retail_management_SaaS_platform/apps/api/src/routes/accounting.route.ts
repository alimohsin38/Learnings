import { Router } from 'express';
import { AccountingController } from '../controllers/accounting.controller.js';

const router = Router();
const controller = new AccountingController();

router.get('/trial-balance/:financialYear', controller.getTrialBalance);
router.get('/profit-loss/:financialYear', controller.getProfitAndLoss);
router.get('/balance-sheet/:financialYear', controller.getBalanceSheet);
router.get('/cash-flow/:financialYear', controller.getCashFlow);
router.get('/inventory/valuation', controller.getInventoryValuation);
router.get('/exports/excel/:financialYear', controller.exportExcel);

export default router;
