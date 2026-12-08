import { Router } from 'express';
import { PortfolioTransferController } from '../controllers/portfolio-transfer.controller.js';

const router = Router();
const controller = new PortfolioTransferController();

router.get('/marketplace', controller.listMarketplace);
router.post('/purchase-requests', controller.requestPurchase);
router.post('/sale-requests', controller.requestSale);
router.post('/payments/initiate', controller.initiatePayment);
router.post('/payments/verify', controller.verifyPayment);
router.post('/approve', controller.approveTransfer);
router.post('/cancel/:transferId', controller.cancelTransfer);
router.post('/shop-visits', controller.requestVisit);
router.post('/shop-visits/:visitId/approve', controller.approveVisit);
router.get('/:transferId/timeline', controller.getTransferTimeline);
router.get('/:transferId/audit', controller.getAuditTrail);

export default router;
