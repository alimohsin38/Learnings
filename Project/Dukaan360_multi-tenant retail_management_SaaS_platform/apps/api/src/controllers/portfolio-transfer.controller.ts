import type { Request, Response } from 'express';
import { portfolioTransferService } from '../services/portfolio-transfer.service.js';

export class PortfolioTransferController {
  constructor(private readonly service = portfolioTransferService) {}

  listMarketplace = (_req: Request, res: Response) => {
    res.status(200).json({ success: true, data: this.service.listMarketplaceShops() });
  };

  requestPurchase = async (req: Request, res: Response) => {
    try {
      const result = this.service.requestPurchase({
        shopId: req.body.shopId,
        buyerSubAdminId: req.body.buyerSubAdminId,
        buyerIdentityVerified: req.body.buyerIdentityVerified,
        requestedPrice: Number(req.body.requestedPrice ?? 0),
        idempotencyKey: req.body.idempotencyKey,
      });
      res.status(201).json({ success: true, data: result, message: 'Purchase request submitted' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Purchase request failed';
      res.status(400).json({ success: false, message });
    }
  };

  requestSale = async (req: Request, res: Response) => {
    try {
      const result = this.service.requestSale({
        shopId: req.body.shopId,
        sellerSubAdminId: req.body.sellerSubAdminId,
        buyerSubAdminId: req.body.buyerSubAdminId,
        salePrice: Number(req.body.salePrice ?? 0),
        buyerIdentityVerified: req.body.buyerIdentityVerified,
        idempotencyKey: req.body.idempotencyKey,
      });
      res.status(201).json({ success: true, data: result, message: 'Sale request submitted' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sale request failed';
      res.status(400).json({ success: false, message });
    }
  };

  initiatePayment = async (req: Request, res: Response) => {
    try {
      const result = this.service.initiatePayment({
        transferId: req.body.transferId,
        provider: req.body.provider,
        amount: Number(req.body.amount ?? 0),
        idempotencyKey: req.body.idempotencyKey,
      });
      res.status(201).json({ success: true, data: result, message: 'Payment initiated' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payment initiation failed';
      res.status(400).json({ success: false, message });
    }
  };

  verifyPayment = async (req: Request, res: Response) => {
    try {
      const result = this.service.verifyPayment({
        transferId: req.body.transferId,
        paymentId: req.body.paymentId,
        provider: req.body.provider,
        signature: req.body.signature,
        idempotencyKey: req.body.idempotencyKey,
      });
      res.status(200).json({ success: true, data: result, message: 'Payment verified' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payment verification failed';
      res.status(400).json({ success: false, message });
    }
  };

  approveTransfer = async (req: Request, res: Response) => {
    try {
      const result = this.service.approveTransfer({
        transferId: req.body.transferId,
        actorRole: req.body.actorRole,
        decision: req.body.decision,
        note: req.body.note,
      });
      res.status(200).json({ success: true, data: result, message: 'Transfer approval processed' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Approval failed';
      res.status(400).json({ success: false, message });
    }
  };

  cancelTransfer = async (req: Request, res: Response) => {
    try {
      const transferId = Array.isArray(req.params.transferId) ? req.params.transferId[0] : req.params.transferId;
      const actorRole = Array.isArray(req.body.actorRole) ? req.body.actorRole[0] : req.body.actorRole;
      const result = this.service.cancelTransfer(transferId, actorRole);
      res.status(200).json({ success: true, data: result, message: 'Transfer cancelled' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cancellation failed';
      res.status(400).json({ success: false, message });
    }
  };

  requestVisit = async (req: Request, res: Response) => {
    try {
      const result = this.service.requestShopVisit({
        shopId: req.body.shopId,
        requestedBy: req.body.requestedBy,
        shopkeeperId: req.body.shopkeeperId,
        proposedDate: req.body.proposedDate,
        idempotencyKey: req.body.idempotencyKey,
      });
      res.status(201).json({ success: true, data: result, message: 'Visit request submitted' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Visit request failed';
      res.status(400).json({ success: false, message });
    }
  };

  approveVisit = async (req: Request, res: Response) => {
    try {
      const visitId = Array.isArray(req.params.visitId) ? req.params.visitId[0] : req.params.visitId;
      const actorRole = Array.isArray(req.body.actorRole) ? req.body.actorRole[0] : req.body.actorRole;
      const result = this.service.approveVisit(visitId, actorRole);
      res.status(200).json({ success: true, data: result, message: 'Visit approved' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Visit approval failed';
      res.status(400).json({ success: false, message });
    }
  };

  getTransferTimeline = async (req: Request, res: Response) => {
    try {
      const transferId = Array.isArray(req.params.transferId) ? req.params.transferId[0] : req.params.transferId;
      const result = this.service.getTransferTimeline(transferId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Timeline load failed';
      res.status(400).json({ success: false, message });
    }
  };

  getAuditTrail = async (req: Request, res: Response) => {
    try {
      const transferId = Array.isArray(req.params.transferId) ? req.params.transferId[0] : req.params.transferId;
      const result = this.service.getAuditTrail(transferId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Audit trail load failed';
      res.status(400).json({ success: false, message });
    }
  };
}
