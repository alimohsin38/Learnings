import { prisma } from '../config/prisma.js';

export class TenantRepository {
  async findAll() {
    return prisma.tenant.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: { name: string; slug: string; status?: string }) {
    return prisma.tenant.create({
      data: {
        name: data.name,
        slug: data.slug,
        status: data.status ?? 'ACTIVE',
      },
    });
  }
}
