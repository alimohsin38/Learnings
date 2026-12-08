import { Router } from 'express';
import accountingRoutes from './accounting.route.js';
import commissionRoutes from './commission.route.js';
import healthRoutes from './health.route.js';
import portalRoutes from './portal.route.js';
import portfolioTransferRoutes from './portfolio-transfer.route.js';
import registrationRoutes from './registration.route.js';
import subscriptionRoutes from './subscription.route.js';
import tenantRoutes from './tenant.route.js';

const apiRouter = Router();

apiRouter.use('/accounting', accountingRoutes);
apiRouter.use('/commission', commissionRoutes);
apiRouter.use('/health', healthRoutes);
apiRouter.use('/portal', portalRoutes);
apiRouter.use('/portfolio-transfers', portfolioTransferRoutes);
apiRouter.use('/registrations', registrationRoutes);
apiRouter.use('/subscriptions', subscriptionRoutes);
apiRouter.use('/tenants', tenantRoutes);

export default apiRouter;
