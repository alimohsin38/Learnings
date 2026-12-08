import { Router } from 'express';
import { PortalController } from '../controllers/portal.controller.js';
import { authenticate, authorizeRole, authorizeTenantScope } from '../middleware/auth.middleware.js';

const router = Router();
const controller = new PortalController();

router.get('/sub-admin/:tenantId/dashboard', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getSubAdminDashboard);
router.get('/sub-admin/:tenantId/shops', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getSubAdminShops);
router.get('/sub-admin/:tenantId/shops/:shopId', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getSubAdminShop);
router.get('/sub-admin/:tenantId/performance', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getSubAdminPerformance);
router.get('/sub-admin/:tenantId/commissions', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getCommissionOverview);
router.get('/sub-admin/:tenantId/commission-history', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getCommissionHistory);
router.get('/sub-admin/:tenantId/payouts', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getPayoutHistory);
router.get('/sub-admin/:tenantId/marketplace', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getMarketplace);
router.get('/sub-admin/:tenantId/purchase-requests', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getPurchaseRequests);
router.get('/sub-admin/:tenantId/sale-requests', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getSaleRequests);
router.get('/sub-admin/:tenantId/transfers', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getTransferHistory);
router.get('/sub-admin/:tenantId/visit-requests', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getVisitRequests);
router.get('/sub-admin/:tenantId/notifications', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getNotifications);
router.get('/sub-admin/:tenantId/profile', authenticate, authorizeRole(['SUB_ADMIN']), authorizeTenantScope, controller.getProfile);

router.get('/shopkeeper/:tenantId/dashboard', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperDashboard);
router.get('/shopkeeper/:tenantId/products', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperProducts);
router.get('/shopkeeper/:tenantId/categories', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperCategories);
router.get('/shopkeeper/:tenantId/inventory', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperInventory);
router.get('/shopkeeper/:tenantId/customers', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperCustomers);
router.get('/shopkeeper/:tenantId/expenses', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperExpenses);
router.get('/shopkeeper/:tenantId/reports', authenticate, authorizeRole(['SHOP_OWNER', 'SHOP_EMPLOYEE']), authorizeTenantScope, controller.getShopkeeperReports);

export default router;
