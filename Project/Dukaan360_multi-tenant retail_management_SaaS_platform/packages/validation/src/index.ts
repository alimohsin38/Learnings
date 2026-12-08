import { z } from 'zod';

export const tenantCreateSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']).optional(),
});

export const userCreateSchema = z.object({
  tenantId: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  isActive: z.boolean().optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type TenantCreateInput = z.infer<typeof tenantCreateSchema>;
export type UserCreateInput = z.infer<typeof userCreateSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
