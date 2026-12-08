import type { Request, Response } from 'express';
import { TenantService } from '../services/tenant.service.js';

export class TenantController {
  constructor(private readonly service = new TenantService()) {}

  listTenants = async (_req: Request, res: Response) => {
    const tenants = await this.service.listTenants();
    res.status(200).json({ success: true, data: tenants });
  };

  createTenant = async (req: Request, res: Response) => {
    const tenant = await this.service.createTenant(req.body);
    res.status(201).json({ success: true, data: tenant, message: 'Tenant created successfully' });
  };
}
