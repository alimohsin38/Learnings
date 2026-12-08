import { Router } from 'express';
import { CommissionController } from '../controllers/commission.controller.js';

const router = Router();
const controller = new CommissionController();

router.post('/compute', controller.compute);
router.get('/ledger', controller.ledger);
router.post('/payouts/approve', controller.payout);

export default router;
