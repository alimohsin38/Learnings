import { prisma } from '../config/prisma.js';

export class AuthRepository {
  async findUserByEmail(email: string) {
    return prisma.user.findFirst({
      where: { email },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    }) as Promise<any>;
  }

  async findUserById(id: string) {
    return prisma.user.findFirst({
      where: { id },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    }) as Promise<any>;
  }

  async createUser(data: {
    email: string;
    fullName: string;
    password: string;
    tenantId?: string | null;
    phone?: string | null;
    isActive?: boolean;
    mfaEnabled?: boolean;
  }) {
    return prisma.user.create({
      data: {
        email: data.email,
        fullName: data.fullName,
        password: data.password,
        tenantId: data.tenantId ?? undefined,
        phone: data.phone ?? undefined,
        isActive: data.isActive ?? true,
        mfaEnabled: data.mfaEnabled ?? false,
      },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    }) as Promise<any>;
  }

  async createRole(data: { name: string; tenantId?: string | null; description?: string; isSystem?: boolean }) {
    return prisma.role.create({
      data: {
        name: data.name,
        tenantId: data.tenantId ?? undefined,
        description: data.description ?? undefined,
        isSystem: data.isSystem ?? false,
      },
    }) as Promise<any>;
  }

  async assignRoleToUser(userId: string, roleId: string) {
    return prisma.userRole.create({
      data: {
        userId,
        roleId,
      },
    });
  }

  async findRoleByName(name: string, tenantId?: string | null) {
    return prisma.role.findFirst({
      where: {
        name,
        tenantId: tenantId ?? undefined,
      },
    }) as Promise<any>;
  }

  async createSession(data: {
    userId: string;
    tenantId?: string | null;
    sessionKey: string;
    userAgent?: string | null;
    ipAddress?: string | null;
    deviceName?: string | null;
    expiresAt: Date;
  }) {
    return prisma.session.create({
      data: {
        userId: data.userId,
        tenantId: data.tenantId ?? undefined,
        sessionKey: data.sessionKey,
        userAgent: data.userAgent ?? undefined,
        ipAddress: data.ipAddress ?? undefined,
        deviceName: data.deviceName ?? undefined,
        expiresAt: data.expiresAt,
      },
    }) as Promise<any>;
  }

  async revokeSession(sessionKey: string) {
    return prisma.session.updateMany({
      where: { sessionKey },
      data: { revokedAt: new Date() },
    });
  }

  async createAuditLog(data: {
    tenantId?: string | null;
    userId?: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    details?: Record<string, unknown> | null;
  }) {
    return prisma.auditLog.create({
      data: {
        tenantId: data.tenantId ?? undefined,
        userId: data.userId ?? undefined,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId ?? undefined,
        details: (data.details ?? undefined) as any,
      },
    }) as Promise<any>;
  }

  async getActiveSuperAdminCount() {
    const role = await prisma.role.findFirst({
      where: { name: 'SUPER_ADMIN', tenantId: undefined },
    });

    if (!role) {
      return 0;
    }

    const count = await prisma.userRole.count({
      where: { roleId: role.id },
    });

    return count;
  }
}
