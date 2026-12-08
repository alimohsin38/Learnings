import { Router } from 'express';
import { TenantController } from '../controllers/tenant.controller.js';

const router = Router();
const controller = new TenantController();

router.get('/', controller.listTenants);
router.post('/', controller.createTenant);

export default router;
