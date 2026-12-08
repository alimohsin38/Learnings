type PortalTenantData = {
  tenantId: string;
  subAdmin: {
    id: string;
    name: string;
    email: string;
    region: string;
    portfolioSize: number;
    freeTier: boolean;
  };
  shops: Array<{
    id: string;
    name: string;
    status: 'ACTIVE' | 'ON_HOLD' | 'PENDING' | 'SUSPENDED';
    city: string;
    owner: string;
    monthlyRevenue: number;
    commissionRate: number;
    assignedSubAdminId: string;
    category: string;
  }>;
  performance: Array<{ label: string; value: string; trend: string }>;
  commissionOverview: { locked: number; pending: number; paid: number; nextPayoutDate: string };
  commissionHistory: Array<{ id: string; shop: string; amount: number; status: 'PAID' | 'PENDING' | 'REVIEW'; date: string; reason: string }>;
  payoutHistory: Array<{ id: string; amount: number; status: 'PAID' | 'PROCESSING'; date: string; method: string }>;
  marketplace: Array<{ id: string; title: string; price: number; category: string; seller: string; status: string }>;
  purchaseRequests: Array<{ id: string; shop: string; amount: number; status: 'PENDING' | 'APPROVED' | 'REJECTED'; requestedAt: string }>;
  saleRequests: Array<{ id: string; shop: string; amount: number; status: 'PENDING' | 'APPROVED'; requestedAt: string }>;
  transferHistory: Array<{ id: string; from: string; to: string; amount: number; date: string; status: string }>;
  visitRequests: Array<{ id: string; shop: string; date: string; type: string; status: 'PENDING' | 'APPROVED'; assignee: string }>;
  notifications: Array<{ id: string; title: string; detail: string; createdAt: string; read: boolean }>;
  profile: { fullName: string; email: string; phone: string; region: string; subAdminSince: string; portfolioStatus: string };
  sales: Array<{ label: string; value: number; type: string }>;
  inventory: Array<{ item: string; stock: number; lowStock: boolean }>;
  categories: Array<{ name: string; products: number; status: string }>;
  expenses: Array<{ id: string; category: string; amount: number; date: string; status: string }>;
};

const tenantCatalog: Record<string, PortalTenantData> = {
  'tenant-100': {
    tenantId: 'tenant-100',
    subAdmin: {
      id: 'sub-admin-100',
      name: 'DEMO - Aarav Nair',
      email: 'aarav@demo.dukaan360.com',
      region: 'Bengaluru',
      portfolioSize: 4,
      freeTier: true,
    },
    shops: [
      { id: 'shop-1001', name: 'DEMO - Bluebird Mart', status: 'ACTIVE', city: 'Bengaluru', owner: 'Rohan Mehta', monthlyRevenue: 24500, commissionRate: 8, assignedSubAdminId: 'sub-admin-100', category: 'Electronics' },
      { id: 'shop-1002', name: 'DEMO - Urban Cart', status: 'PENDING', city: 'Hyderabad', owner: 'Sana Iqbal', monthlyRevenue: 12000, commissionRate: 7, assignedSubAdminId: 'sub-admin-100', category: 'Fashion' },
      { id: 'shop-1003', name: 'DEMO - Green Basket', status: 'ON_HOLD', city: 'Mysuru', owner: 'Neha Kapoor', monthlyRevenue: 18200, commissionRate: 9, assignedSubAdminId: 'sub-admin-100', category: 'Groceries' },
    ],
    performance: [
      { label: 'Portfolio GMV', value: '₹84.6L', trend: '+12.4%' },
      { label: 'Avg. conversion', value: '18.3%', trend: '+2.1%' },
      { label: 'Commission share', value: '₹2.4L', trend: '+7.9%' },
      { label: 'Service tickets', value: '14', trend: '-3.2%' },
    ],
    commissionOverview: { locked: 62000, pending: 18400, paid: 32000, nextPayoutDate: '2026-11-25' },
    commissionHistory: [
      { id: 'COM-1001', shop: 'Bluebird Mart', amount: 18400, status: 'PAID', date: '2026-11-12', reason: 'Monthly commission' },
      { id: 'COM-1002', shop: 'Green Basket', amount: 12800, status: 'PENDING', date: '2026-11-16', reason: 'Performance bonus' },
      { id: 'COM-1003', shop: 'Urban Cart', amount: 9600, status: 'REVIEW', date: '2026-11-10', reason: 'Referral adjustment' },
    ],
    payoutHistory: [
      { id: 'PAYOUT-101', amount: 32000, status: 'PAID', date: '2026-11-12', method: 'UPI' },
      { id: 'PAYOUT-102', amount: 18400, status: 'PROCESSING', date: '2026-11-16', method: 'Bank transfer' },
    ],
    marketplace: [
      { id: 'MKT-101', title: 'Smart POS bundle', price: 25000, category: 'Hardware', seller: 'Dukaan360', status: 'Available' },
      { id: 'MKT-102', title: 'Inventory analytics suite', price: 18500, category: 'Software', seller: 'RetailOps', status: 'Featured' },
    ],
    purchaseRequests: [
      { id: 'PR-101', shop: 'Bluebird Mart', amount: 12000, status: 'PENDING', requestedAt: '2026-11-15' },
      { id: 'PR-102', shop: 'Urban Cart', amount: 6500, status: 'APPROVED', requestedAt: '2026-11-12' },
    ],
    saleRequests: [
      { id: 'SR-101', shop: 'Green Basket', amount: 24000, status: 'PENDING', requestedAt: '2026-11-16' },
    ],
    transferHistory: [
      { id: 'TR-101', from: 'Bluebird Mart', to: 'Urban Cart', amount: 6400, date: '2026-11-09', status: 'SUCCESS' },
    ],
    visitRequests: [
      { id: 'VIS-101', shop: 'Green Basket', date: '2026-11-18', type: 'Operational review', status: 'PENDING', assignee: 'Aarav Nair' },
    ],
    notifications: [
      { id: 'N-101', title: 'Commission payout updated', detail: 'Next payout scheduled for 25 Nov 2026', createdAt: '2026-11-16T09:00:00.000Z', read: false },
      { id: 'N-102', title: 'Shop visit confirmed', detail: 'Green Basket visit request approved', createdAt: '2026-11-15T08:30:00.000Z', read: true },
    ],
    profile: {
      fullName: 'DEMO - Aarav Nair',
      email: 'aarav@demo.dukaan360.com',
      phone: '+91 90000 12345',
      region: 'Bengaluru',
      subAdminSince: '2026-05-14',
      portfolioStatus: 'Active',
    },
    sales: [
      { label: 'Gross sales', value: 248000, type: 'revenue' },
      { label: 'Returns', value: 5200, type: 'returns' },
      { label: 'Net sales', value: 242800, type: 'revenue' },
    ],
    inventory: [
      { item: 'Smart labels', stock: 92, lowStock: false },
      { item: 'Thermal printer rolls', stock: 18, lowStock: true },
    ],
    categories: [
      { name: 'Electronics', products: 320, status: 'Active' },
      { name: 'Fashion', products: 180, status: 'Active' },
    ],
    expenses: [
      { id: 'EXP-1', category: 'Rent', amount: 18000, date: '2026-11-15', status: 'PAID' },
      { id: 'EXP-2', category: 'Logistics', amount: 6400, date: '2026-11-13', status: 'PENDING' },
    ],
  },
};

export class PortalService {
  private getTenantData(tenantId: string) {
    return tenantCatalog[tenantId] ?? tenantCatalog['tenant-100'];
  }

  getSubAdminDashboard(tenantId: string) {
    const tenant = this.getTenantData(tenantId);
    return {
      summary: {
        portfolioSize: tenant.subAdmin.portfolioSize,
        totalRevenue: tenant.shops.reduce((sum, shop) => sum + shop.monthlyRevenue, 0),
        activeShops: tenant.shops.filter((shop) => shop.status === 'ACTIVE').length,
        pendingCommission: tenant.commissionOverview.pending,
      },
      shops: tenant.shops,
      performance: tenant.performance,
      notifications: tenant.notifications.slice(0, 3),
    };
  }

  getSubAdminShops(tenantId: string) {
    return this.getTenantData(tenantId).shops;
  }

  getSubAdminShop(tenantId: string, shopId: string) {
    const tenant = this.getTenantData(tenantId);
    return tenant.shops.find((shop) => shop.id === shopId) ?? tenant.shops[0];
  }

  getSubAdminPerformance(tenantId: string) {
    return this.getTenantData(tenantId).performance;
  }

  getCommissionOverview(tenantId: string) {
    return this.getTenantData(tenantId).commissionOverview;
  }

  getCommissionHistory(tenantId: string) {
    return this.getTenantData(tenantId).commissionHistory;
  }

  getPayoutHistory(tenantId: string) {
    return this.getTenantData(tenantId).payoutHistory;
  }

  getMarketplace(tenantId: string) {
    return this.getTenantData(tenantId).marketplace;
  }

  getPurchaseRequests(tenantId: string) {
    return this.getTenantData(tenantId).purchaseRequests;
  }

  getSaleRequests(tenantId: string) {
    return this.getTenantData(tenantId).saleRequests;
  }

  getTransferHistory(tenantId: string) {
    return this.getTenantData(tenantId).transferHistory;
  }

  getVisitRequests(tenantId: string) {
    return this.getTenantData(tenantId).visitRequests;
  }

  getNotifications(tenantId: string) {
    return this.getTenantData(tenantId).notifications;
  }

  getProfile(tenantId: string) {
    return this.getTenantData(tenantId).profile;
  }

  getShopkeeperDashboard(tenantId: string) {
    const tenant = this.getTenantData(tenantId);
    return {
      sales: tenant.sales,
      inventory: tenant.inventory,
      categories: tenant.categories,
      expenses: tenant.expenses,
      notifications: tenant.notifications.slice(0, 2),
    };
  }

  getShopkeeperProducts(tenantId: string) {
    return [
      { id: 'prod-1', name: 'Smart POS Terminal', category: 'Electronics', stock: 42, price: 24000 },
      { id: 'prod-2', name: 'Premium Billing Ledger', category: 'Software', stock: 89, price: 1900 },
    ];
  }

  getShopkeeperInventory(tenantId: string) {
    return this.getTenantData(tenantId).inventory;
  }

  getShopkeeperCategories(tenantId: string) {
    return this.getTenantData(tenantId).categories;
  }

  getShopkeeperExpenses(tenantId: string) {
    return this.getTenantData(tenantId).expenses;
  }

  getShopkeeperCustomers(tenantId: string) {
    return [
      { id: 'cust-1', name: 'Rahul', totalOrders: 28, balance: 8420 },
      { id: 'cust-2', name: 'Meera', totalOrders: 19, balance: 6220 },
    ];
  }

  getShopkeeperReports(tenantId: string) {
    return {
      sales: this.getShopkeeperDashboard(tenantId).sales,
      inventory: this.getShopkeeperInventory(tenantId),
      expenses: this.getShopkeeperExpenses(tenantId),
    };
  }
}

export const portalService = new PortalService();
