import { describe, expect, it } from 'vitest';
import { AccountingEngine } from '../services/accounting-engine.service.js';

describe('accounting engine', () => {
  it('posts double-entry journal entries and balances the trial balance', () => {
    const engine = new AccountingEngine();

    const cash = engine.createAccount({
      code: '1001',
      name: 'Cash',
      type: 'ASSET',
      category: 'CURRENT_ASSET',
      financialYear: '2026-2027',
    });
    const sales = engine.createAccount({
      code: '4001',
      name: 'Sales',
      type: 'REVENUE',
      category: 'SALES',
      financialYear: '2026-2027',
    });
    const cogs = engine.createAccount({
      code: '5001',
      name: 'Cost of Goods Sold',
      type: 'EXPENSE',
      category: 'DIRECT_EXPENSE',
      financialYear: '2026-2027',
    });
    const inventory = engine.createAccount({
      code: '1301',
      name: 'Inventory',
      type: 'ASSET',
      category: 'INVENTORY',
      financialYear: '2026-2027',
    });

    const sale = engine.recordSale({
      date: new Date('2026-11-16T00:00:00.000Z'),
      customerId: 'customer-1',
      items: [{ sku: 'SKU-1', qty: 2, unitPrice: 500, unitCost: 300 }],
      paymentMethod: 'UPI',
      accountIds: {
        cashAccountId: cash.id,
        salesAccountId: sales.id,
        inventoryAccountId: inventory.id,
        expenseAccountId: cogs.id,
      },
    });

    expect(sale.status).toBe('POSTED');
    expect(sale.debitTotal).toBe(sale.creditTotal);
    expect(engine.getTrialBalance('2026-2027').totalDebit).toBe(engine.getTrialBalance('2026-2027').totalCredit);
    expect(engine.getCustomerLedger('customer-1', '2026-2027').openingBalance).toBe(0);
  });

  it('keeps inventory valuation and accounting in sync for sales and returns', () => {
    const engine = new AccountingEngine();

    const purchase = engine.recordPurchase({
      date: new Date('2026-11-01T00:00:00.000Z'),
      supplierId: 'supplier-1',
      items: [{ sku: 'SKU-2', qty: 10, unitCost: 120 }],
      paymentMethod: 'NET_BANKING',
      accountIds: {
        cashAccountId: engine.createAccount({ code: '1002', name: 'Bank', type: 'ASSET', category: 'BANK', financialYear: '2026-2027' }).id,
        inventoryAccountId: engine.createAccount({ code: '1302', name: 'Inventory', type: 'ASSET', category: 'INVENTORY', financialYear: '2026-2027' }).id,
        payableAccountId: engine.createAccount({ code: '2101', name: 'Supplier Payable', type: 'LIABILITY', category: 'CURRENT_LIABILITY', financialYear: '2026-2027' }).id,
      },
    });

    const sale = engine.recordSale({
      date: new Date('2026-11-10T00:00:00.000Z'),
      customerId: 'customer-2',
      items: [{ sku: 'SKU-2', qty: 3, unitPrice: 180, unitCost: 120 }],
      paymentMethod: 'CARD',
      accountIds: {
        cashAccountId: engine.createAccount({ code: '1003', name: 'Card Clearing', type: 'ASSET', category: 'CURRENT_ASSET', financialYear: '2026-2027' }).id,
        salesAccountId: engine.createAccount({ code: '4002', name: 'Sales', type: 'REVENUE', category: 'SALES', financialYear: '2026-2027' }).id,
        inventoryAccountId: engine.getInventoryItem('SKU-2').accountId,
        expenseAccountId: engine.createAccount({ code: '5002', name: 'Cost of Goods Sold', type: 'EXPENSE', category: 'DIRECT_EXPENSE', financialYear: '2026-2027' }).id,
      },
    });

    const salesReturn = engine.recordSalesReturn({
      date: new Date('2026-11-12T00:00:00.000Z'),
      customerId: 'customer-2',
      items: [{ sku: 'SKU-2', qty: 1, unitPrice: 180, unitCost: 120 }],
      paymentMethod: 'CASH',
      accountIds: {
        cashAccountId: engine.createAccount({ code: '1004', name: 'Cash', type: 'ASSET', category: 'CURRENT_ASSET', financialYear: '2026-2027' }).id,
        salesReturnAccountId: engine.createAccount({ code: '4003', name: 'Sales Returns', type: 'REVENUE', category: 'SALES_RETURN', financialYear: '2026-2027' }).id,
        inventoryAccountId: engine.getInventoryItem('SKU-2').accountId,
      },
    });

    const valuation = engine.getInventoryValuation('default', '2026-2027');
    expect(valuation.totalUnits).toBe(8);
    expect(valuation.totalValue).toBe(960);
    expect(sale.status).toBe('POSTED');
    expect(salesReturn.status).toBe('POSTED');
    expect(engine.getBalanceSheet('2026-2027').assets).toBeGreaterThan(0);
  });

  it('supports Indian financial years and year-over-year comparison', () => {
    const engine = new AccountingEngine();

    const fy = engine.getFinancialYear(new Date('2026-11-16T00:00:00.000Z'));
    expect(fy.label).toBe('2026-2027');

    const previous = engine.getFinancialYear(new Date('2025-04-01T00:00:00.000Z'));
    expect(previous.label).toBe('2025-2026');

    const comparison = engine.compareYearOverYear('2026-2027', '2025-2026');
    expect(typeof comparison).toBe('object');
    expect(Array.isArray(comparison.changes)).toBe(true);
  });
});
