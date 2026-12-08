import { tenantSchema } from '../validators/common.validator.js';
import { TenantRepository } from '../repositories/tenant.repository.js';

export class TenantService {
  constructor(private readonly repository = new TenantRepository()) {}

  async listTenants() {
    return this.repository.findAll();
  }

  async createTenant(input: unknown) {
    const parsed = tenantSchema.parse(input);
    return this.repository.create(parsed);
  }
}
