import type { Request, Response } from 'express';
import { portalService } from '../services/portal.service.js';

export class PortalController {
  private tenantId(req: Request) {
    return String(req.params.tenantId ?? req.user?.tenantId ?? 'tenant-100');
  }

  getSubAdminDashboard = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getSubAdminDashboard(this.tenantId(req)) });
  };

  getSubAdminShops = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getSubAdminShops(this.tenantId(req)) });
  };

  getSubAdminShop = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getSubAdminShop(this.tenantId(req), String(req.params.shopId ?? 'shop-1001')) });
  };

  getSubAdminPerformance = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getSubAdminPerformance(this.tenantId(req)) });
  };

  getCommissionOverview = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getCommissionOverview(this.tenantId(req)) });
  };

  getCommissionHistory = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getCommissionHistory(this.tenantId(req)) });
  };

  getPayoutHistory = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getPayoutHistory(this.tenantId(req)) });
  };

  getMarketplace = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getMarketplace(this.tenantId(req)) });
  };

  getPurchaseRequests = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getPurchaseRequests(this.tenantId(req)) });
  };

  getSaleRequests = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getSaleRequests(this.tenantId(req)) });
  };

  getTransferHistory = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getTransferHistory(this.tenantId(req)) });
  };

  getVisitRequests = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getVisitRequests(this.tenantId(req)) });
  };

  getNotifications = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getNotifications(this.tenantId(req)) });
  };

  getProfile = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getProfile(this.tenantId(req)) });
  };

  getShopkeeperDashboard = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperDashboard(this.tenantId(req)) });
  };

  getShopkeeperProducts = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperProducts(this.tenantId(req)) });
  };

  getShopkeeperInventory = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperInventory(this.tenantId(req)) });
  };

  getShopkeeperCategories = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperCategories(this.tenantId(req)) });
  };

  getShopkeeperCustomers = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperCustomers(this.tenantId(req)) });
  };

  getShopkeeperExpenses = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperExpenses(this.tenantId(req)) });
  };

  getShopkeeperReports = (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: portalService.getShopkeeperReports(this.tenantId(req)) });
  };
}
