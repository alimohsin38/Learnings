export type ShopStatus =
  | 'PENDING'
  | 'ACTIVE'
  | 'ON_HOLD'
  | 'SUSPENDED'
  | 'BLOCKED'
  | 'ARCHIVED'
  | 'DELETION_REQUESTED';

export type DashboardStats = {
  totalShops: number;
  activeShops: number;
  pendingShops: number;
  suspendedShops: number;
  totalSubAdmins: number;
  activeSubscriptions: number;
  trialSubscriptions: number;
  subscriptionRevenue: number;
  commissionLiabilities: number;
  shopPortfolioSales: number;
};

export type RecentActivity = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'approval' | 'payment' | 'subscription' | 'audit';
  isDemo?: boolean;
};

export type ShopSummary = {
  id: string;
  shopName: string;
  ownerName: string;
  status: ShopStatus;
  assignedSubAdmin: string | null;
  subscriptionStatus: 'ACTIVE' | 'TRIAL' | 'PAST_DUE';
  monthlyRevenue: number;
  isDemo?: boolean;
};

export type ShopProfile = ShopSummary & {
  email: string;
  phone: string;
  category: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  gstin: string | null;
  currentPortfolio: string;
  owners: Array<{ name: string; role: string; status: string }>;
  employees: Array<{ name: string; role: string; status: string }>;
  customers: Array<{ name: string; totalOrders: number; spend: number }>;
  paymentHistory: Array<{ id: string; amount: number; status: string; date: string }>;
  accounting: { revenue: number; expenses: number; net: number; ledgerBalance: number };
  financialYears: Array<{ year: string; revenue: number; profit: number }>;
  auditTrail: Array<{ id: string; message: string; timestamp: string; actor: string }>;
};

export type RegistrationRequest = {
  id: string;
  applicantType: 'SHOPKEEPER' | 'SUB_ADMIN';
  applicantName: string;
  email: string;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'ADDITIONAL_INFORMATION_REQUIRED';
  submittedAt: string;
  isDemo?: boolean;
};

const demoAuditRecords: Array<{ id: string; action: string; reason: string; actor: string; timestamp: string }> = [
  { id: 'AUD-1001', action: 'SHOP_STATUS_UPDATED', reason: 'KYC verification failed', actor: 'SUPER_ADMIN', timestamp: '2026-11-16T10:15:00.000Z' },
  { id: 'AUD-1002', action: 'SUB_ADMIN_ASSIGNED', reason: 'Business ownership reassigned', actor: 'SUPER_ADMIN', timestamp: '2026-11-15T09:00:00.000Z' },
  { id: 'AUD-1003', action: 'PAYMENT_REVIEWED', reason: 'Invoice discrepancy resolved', actor: 'FINANCE', timestamp: '2026-11-14T15:30:00.000Z' },
];

const demoShops: ShopSummary[] = [
  { id: 'shop-1001', shopName: 'DEMO - Bluebird Mart', ownerName: 'Rohan Mehta', status: 'ACTIVE', assignedSubAdmin: 'Aarav Nair', subscriptionStatus: 'ACTIVE', monthlyRevenue: 24500, isDemo: true },
  { id: 'shop-1002', shopName: 'DEMO - Urban Cart', ownerName: 'Sana Iqbal', status: 'PENDING', assignedSubAdmin: null, subscriptionStatus: 'TRIAL', monthlyRevenue: 0, isDemo: true },
  { id: 'shop-1003', shopName: 'DEMO - Green Basket', ownerName: 'Neha Kapoor', status: 'SUSPENDED', assignedSubAdmin: 'Priya Shah', subscriptionStatus: 'PAST_DUE', monthlyRevenue: 18200, isDemo: true },
  { id: 'shop-1004', shopName: 'DEMO - Lotus Corner', ownerName: 'Vikram Reddy', status: 'ON_HOLD', assignedSubAdmin: 'Rahul Das', subscriptionStatus: 'ACTIVE', monthlyRevenue: 21000, isDemo: true },
];

const demoRegistrations: RegistrationRequest[] = [
  { id: 'REG-1042', applicantType: 'SHOPKEEPER', applicantName: 'DEMO - Northwind Retail', email: 'demo.northwind@example.com', status: 'SUBMITTED', submittedAt: '2026-11-16T09:00:00.000Z', isDemo: true },
  { id: 'REG-1045', applicantType: 'SHOPKEEPER', applicantName: 'DEMO - Urban Valley', email: 'demo.urban@example.com', status: 'UNDER_REVIEW', submittedAt: '2026-11-15T06:30:00.000Z', isDemo: true },
  { id: 'REG-1048', applicantType: 'SUB_ADMIN', applicantName: 'DEMO - Nina James', email: 'demo.nina@example.com', status: 'ADDITIONAL_INFORMATION_REQUIRED', submittedAt: '2026-11-14T12:15:00.000Z', isDemo: true },
];

export class SuperAdminService {
  getDashboard() {
    return {
      stats: {
        totalShops: 128,
        activeShops: 92,
        pendingShops: 21,
        suspendedShops: 7,
        totalSubAdmins: 18,
        activeSubscriptions: 74,
        trialSubscriptions: 13,
        subscriptionRevenue: 184500,
        commissionLiabilities: 28650,
        shopPortfolioSales: 932000,
      } as DashboardStats,
      recentActivities: [
        { id: 'ACT-1', title: 'DEMO - Shop approved', description: 'Bluebird Mart moved to ACTIVE status after KYC verification', timestamp: '2026-11-16T10:10:00.000Z', type: 'approval', isDemo: true },
        { id: 'ACT-2', title: 'DEMO - Payment verified', description: 'Subscription payout for Urban Cart reviewed and cleared', timestamp: '2026-11-16T08:40:00.000Z', type: 'payment', isDemo: true },
        { id: 'ACT-3', title: 'DEMO - Trial started', description: 'Lotus Corner trial started under Super Admin portfolio', timestamp: '2026-11-15T18:25:00.000Z', type: 'subscription', isDemo: true },
      ] as RecentActivity[],
      isDemo: true,
    };
  }

  getShops() {
    return demoShops;
  }

  getShopById(shopId: string) {
    const shop = demoShops.find((item) => item.id === shopId) ?? demoShops[0];
    return {
      ...shop,
      email: 'demo.owner@example.com',
      phone: '+91 98765 43210',
      category: 'Electronics',
      address: 'DEMO - MG Road, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      gstin: '29ABCDE1234F1Z5',
      currentPortfolio: 'SUPER_ADMIN',
      owners: [
        { name: shop.ownerName, role: 'Owner', status: 'Verified' },
        { name: 'DEMO - Aarav Nair', role: 'Operations Lead', status: 'Active' },
      ],
      employees: [
        { name: 'DEMO - Pooja', role: 'Store Manager', status: 'Active' },
        { name: 'DEMO - Sameer', role: 'Cashier', status: 'Active' },
      ],
      customers: [
        { name: 'DEMO - Rahul', totalOrders: 28, spend: 8420 },
        { name: 'DEMO - Meera', totalOrders: 19, spend: 6220 },
      ],
      paymentHistory: [
        { id: 'INV-1001', amount: 12500, status: 'PAID', date: '2026-11-15' },
        { id: 'INV-1002', amount: 9700, status: 'PENDING', date: '2026-11-08' },
      ],
      accounting: { revenue: 124500, expenses: 68500, net: 56000, ledgerBalance: 32200 },
      financialYears: [
        { year: '2025-26', revenue: 960000, profit: 217000 },
        { year: '2024-25', revenue: 845000, profit: 187000 },
      ],
      auditTrail: demoAuditRecords.map((record) => ({ ...record, message: record.action + ': ' + record.reason })),
      isDemo: true,
    } as ShopProfile;
  }

  getRegistrationRequests() {
    return demoRegistrations;
  }

  updateShopStatus(shopId: string, status: ShopStatus, reason: string) {
    const shop = demoShops.find((item) => item.id === shopId);
    if (!shop) {
      throw new Error('Shop not found');
    }

    shop.status = status;
    demoAuditRecords.push({
      id: `AUD-${Date.now()}`,
      action: 'SHOP_STATUS_UPDATED',
      reason,
      actor: 'SUPER_ADMIN',
      timestamp: new Date().toISOString(),
    });

    return shop;
  }

  assignSubAdmin(shopId: string, subAdminId: string, reason: string) {
    const shop = demoShops.find((item) => item.id === shopId);
    if (!shop) {
      throw new Error('Shop not found');
    }

    shop.assignedSubAdmin = subAdminId;
    demoAuditRecords.push({
      id: `AUD-${Date.now()}`,
      action: 'SHOP_ASSIGNED_TO_SUB_ADMIN',
      reason,
      actor: 'SUPER_ADMIN',
      timestamp: new Date().toISOString(),
    });

    return shop;
  }
}

export const superAdminService = new SuperAdminService();
