export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
export type JournalSide = 'DEBIT' | 'CREDIT';
export type JournalStatus = 'POSTED' | 'REVERSED' | 'DRAFT';
export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'NET_BANKING' | 'WALLET' | 'CREDIT' | 'SPLIT';
export type InventoryMovementType = 'PURCHASE' | 'SALE' | 'SALES_RETURN' | 'PURCHASE_RETURN' | 'ADJUSTMENT' | 'WASTAGE';

export type ChartOfAccount = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  category: string;
  financialYear: string;
  openingBalance: number;
  currentBalance: number;
  isClosed: boolean;
};

export type JournalLine = {
  accountId: string;
  accountCode: string;
  accountName: string;
  side: JournalSide;
  amount: number;
  description: string;
};

export type JournalEntry = {
  id: string;
  referenceId: string;
  description: string;
  date: string;
  financialYear: string;
  status: JournalStatus;
  reversalOfId?: string;
  lines: JournalLine[];
  debitTotal: number;
  creditTotal: number;
  createdAt: string;
};

export type CustomerLedgerEntry = {
  customerId: string;
  referenceId: string;
  amount: number;
  type: 'SALE' | 'PAYMENT' | 'RETURN' | 'CREDIT';
  balance: number;
  date: string;
};

export type SupplierLedgerEntry = {
  supplierId: string;
  referenceId: string;
  amount: number;
  type: 'PURCHASE' | 'PAYMENT' | 'RETURN' | 'CREDIT';
  balance: number;
  date: string;
};

export type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  unitCost: number;
  accountId: string;
  financialYear: string;
  lastValuation: number;
};

export type FinancialYearRecord = {
  label: string;
  start: Date;
  end: Date;
  locked: boolean;
  openingBalances: Record<string, number>;
  closingBalance: number;
};

export type TrialBalanceRow = {
  accountId: string;
  code: string;
  name: string;
  debit: number;
  credit: number;
};

export type ReportComparison = {
  currentYear: string;
  previousYear: string;
  changes: Array<{ label: string; current: number; previous: number; delta: number }>;
};

export class AccountingEngine {
  private readonly accounts = new Map<string, ChartOfAccount>();
  private readonly accountIndex = new Map<string, ChartOfAccount>();
  private readonly journalEntries = new Map<string, JournalEntry>();
  private readonly ledgerEntries = new Map<string, Array<{ accountId: string; entryId: string; amount: number; side: JournalSide; balanceAfter: number; date: string }>>();
  private readonly customerLedger = new Map<string, CustomerLedgerEntry[]>();
  private readonly supplierLedger = new Map<string, SupplierLedgerEntry[]>();
  private readonly inventoryItems = new Map<string, InventoryItem>();
  private readonly financialYears = new Map<string, FinancialYearRecord>();
  private readonly cashRegisters = new Map<string, Array<{ paymentMethod: PaymentMethod; amount: number; referenceId: string; date: string }>>();

  constructor() {
    this.ensureFinancialYear('2025-2026');
    this.ensureFinancialYear('2026-2027');
    this.seedChartOfAccounts('2026-2027');
    this.seedChartOfAccounts('2025-2026');
  }

  getFinancialYear(date: Date) {
    const calendarYear = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const yearStart = month >= 3 ? calendarYear : calendarYear - 1;
    const yearEnd = yearStart + 1;
    const label = `${yearStart}-${yearEnd}`;
    return this.ensureFinancialYear(label);
  }

  ensureFinancialYear(label: string): FinancialYearRecord {
    if (this.financialYears.has(label)) {
      return this.financialYears.get(label)!;
    }

    const [startYear, endYear] = label.split('-').map(Number);
    const record: FinancialYearRecord = {
      label,
      start: new Date(Date.UTC(startYear, 3, 1, 0, 0, 0, 0)),
      end: new Date(Date.UTC(endYear, 2, 31, 23, 59, 59, 999)),
      locked: false,
      openingBalances: {},
      closingBalance: 0,
    };

    this.financialYears.set(label, record);
    return record;
  }

  createAccount(input: {
    code: string;
    name: string;
    type: AccountType;
    category: string;
    financialYear: string;
    openingBalance?: number;
  }): ChartOfAccount {
    const normalized = input.code.trim();
    const existing = this.accountIndex.get(`${input.financialYear}:${normalized}`);
    if (existing) {
      return existing;
    }

    const account: ChartOfAccount = {
      id: `acct-${Math.random().toString(16).slice(2, 10)}`,
      code: normalized,
      name: input.name,
      type: input.type,
      category: input.category,
      financialYear: input.financialYear,
      openingBalance: input.openingBalance ?? 0,
      currentBalance: input.openingBalance ?? 0,
      isClosed: false,
    };

    this.accounts.set(account.id, account);
    this.accountIndex.set(`${input.financialYear}:${normalized}`, account);
    this.ensureFinancialYear(input.financialYear).openingBalances[account.id] = account.openingBalance;
    return { ...account };
  }

  getChartOfAccounts(financialYear: string) {
    return Array.from(this.accounts.values())
      .filter((account) => account.financialYear === financialYear)
      .sort((a, b) => a.code.localeCompare(b.code));
  }

  setOpeningBalance(accountCode: string, amount: number, financialYear: string) {
    const account = this.accountIndex.get(`${financialYear}:${accountCode}`);
    if (!account) {
      throw new Error(`Account ${accountCode} not found in ${financialYear}`);
    }

    const delta = amount - account.openingBalance;
    account.openingBalance = amount;
    account.currentBalance = account.currentBalance + delta;
    this.ensureFinancialYear(financialYear).openingBalances[account.id] = amount;
    return account;
  }

  postJournal(input: {
    referenceId: string;
    description: string;
    date: Date;
    financialYear: string;
    lines: Array<{ accountId: string; side: JournalSide; amount: number; description?: string }>;
    status?: JournalStatus;
    reversalOfId?: string;
  }): JournalEntry {
    const fy = this.ensureFinancialYear(input.financialYear);
    if (fy.locked && !input.reversalOfId) {
      throw new Error(`Financial year ${input.financialYear} is locked for journal posting.`);
    }

    const lines = input.lines.map((line) => {
      const account = this.accounts.get(line.accountId);
      if (!account) {
        throw new Error(`Account ${line.accountId} not found`);
      }

      if (account.financialYear !== input.financialYear) {
        throw new Error(`Account ${account.code} does not belong to ${input.financialYear}`);
      }

      const normalized = {
        accountId: line.accountId,
        accountCode: account.code,
        accountName: account.name,
        side: line.side,
        amount: Number(line.amount),
        description: line.description ?? input.description,
      };

      if (normalized.side === 'DEBIT') {
        account.currentBalance += normalized.amount;
      } else {
        account.currentBalance -= normalized.amount;
      }

      const ledgerKey = `${line.accountId}:${input.referenceId}`;
      const priorList = this.ledgerEntries.get(ledgerKey) ?? [];
      const balanceAfter = account.currentBalance;
      priorList.push({
        accountId: line.accountId,
        entryId: input.referenceId,
        amount: normalized.amount,
        side: normalized.side,
        balanceAfter,
        date: input.date.toISOString(),
      });
      this.ledgerEntries.set(ledgerKey, priorList);
      return normalized;
    });

    const debitTotal = lines.filter((line) => line.side === 'DEBIT').reduce((sum, line) => sum + line.amount, 0);
    const creditTotal = lines.filter((line) => line.side === 'CREDIT').reduce((sum, line) => sum + line.amount, 0);

    if (Math.abs(debitTotal - creditTotal) > 0.01) {
      throw new Error('Journal entry must balance: debits must equal credits.');
    }

    const entry: JournalEntry = {
      id: `jrnl-${Math.random().toString(16).slice(2, 10)}`,
      referenceId: input.referenceId,
      description: input.description,
      date: input.date.toISOString(),
      financialYear: input.financialYear,
      status: input.status ?? 'POSTED',
      reversalOfId: input.reversalOfId,
      lines,
      debitTotal,
      creditTotal,
      createdAt: new Date().toISOString(),
    };

    this.journalEntries.set(entry.referenceId, entry);
    return { ...entry, lines: entry.lines.map((line) => ({ ...line })) };
  }

  reverseEntry(referenceId: string, reason: string) {
    const original = this.journalEntries.get(referenceId);
    if (!original) {
      throw new Error(`Journal entry ${referenceId} not found`);
    }

    const reversalRef = `${referenceId}-REVERSAL`;
    const reversal = this.postJournal({
      referenceId: reversalRef,
      description: `Reversal: ${reason}`,
      date: new Date(),
      financialYear: original.financialYear,
      lines: original.lines.map((line) => ({
        accountId: line.accountId,
        side: line.side === 'DEBIT' ? 'CREDIT' : 'DEBIT',
        amount: line.amount,
        description: `${line.description} (reversal)`,
      })),
      status: 'REVERSED',
      reversalOfId: referenceId,
    });

    original.status = 'REVERSED';
    return reversal;
  }

  getJournalEntries(financialYear: string) {
    return Array.from(this.journalEntries.values()).filter((entry) => entry.financialYear === financialYear);
  }

  getGeneralLedger(accountId: string, financialYear: string) {
    const account = this.accounts.get(accountId);
    if (!account || account.financialYear !== financialYear) {
      throw new Error('Account not found for the requested financial year');
    }

    return {
      account,
      entries: this.ledgerEntries.get(`${accountId}:*`) ?? [],
    };
  }

  getCustodyBalance(accountId: string) {
    const account = this.accounts.get(accountId);
    return account ? account.currentBalance : 0;
  }

  getTrialBalance(financialYear: string) {
    const rows: TrialBalanceRow[] = [];
    const accountRows = this.getChartOfAccounts(financialYear);

    for (const account of accountRows) {
      const entries = Array.from(this.journalEntries.values()).filter((entry) => entry.financialYear === financialYear);
      let debit = 0;
      let credit = 0;

      for (const entry of entries) {
        for (const line of entry.lines) {
          if (line.accountId !== account.id) {
            continue;
          }
          if (line.side === 'DEBIT') {
            debit += line.amount;
          } else {
            credit += line.amount;
          }
        }
      }

      rows.push({
        accountId: account.id,
        code: account.code,
        name: account.name,
        debit,
        credit,
      });
    }

    return {
      rows,
      totalDebit: rows.reduce((sum, row) => sum + row.debit, 0),
      totalCredit: rows.reduce((sum, row) => sum + row.credit, 0),
      balanced: Math.abs(rows.reduce((sum, row) => sum + row.debit - row.credit, 0)) < 0.01,
    };
  }

  getProfitAndLoss(financialYear: string) {
    const entries = this.getJournalEntries(financialYear);
    const revenue = entries.reduce((sum, entry) => {
      return sum + entry.lines.filter((line) => line.accountCode.startsWith('4')).reduce((innerSum, line) => innerSum + (line.side === 'CREDIT' ? line.amount : 0), 0);
    }, 0);

    const expenses = entries.reduce((sum, entry) => {
      return sum + entry.lines.filter((line) => line.accountCode.startsWith('5')).reduce((innerSum, line) => innerSum + (line.side === 'DEBIT' ? line.amount : 0), 0);
    }, 0);

    return {
      revenue,
      expenses,
      netProfit: revenue - expenses,
    };
  }

  getBalanceSheet(financialYear: string) {
    const chart = this.getChartOfAccounts(financialYear);
    const assets = chart.filter((account) => account.type === 'ASSET').reduce((sum, account) => sum + account.currentBalance, 0);
    const liabilities = chart.filter((account) => account.type === 'LIABILITY').reduce((sum, account) => sum + Math.abs(account.currentBalance), 0);
    const equity = chart.filter((account) => account.type === 'EQUITY').reduce((sum, account) => sum + account.currentBalance, 0);

    return {
      assets,
      liabilities,
      equity,
      total: assets,
      isBalanced: Math.abs(assets - (liabilities + equity)) < 0.01,
    };
  }

  getCashFlow(financialYear: string) {
    return {
      operating: this.getProfitAndLoss(financialYear).netProfit,
      investing: 0,
      financing: 0,
      total: this.getProfitAndLoss(financialYear).netProfit,
    };
  }

  getCustomerLedger(customerId: string, financialYear: string) {
    const entries = this.customerLedger.get(customerId) ?? [];
    const filtered = entries.filter((entry) => this.getFinancialYear(new Date(entry.date)).label === financialYear);
    let running = 0;

    const mapped = filtered.map((entry) => {
      running += entry.amount;
      return { ...entry, balance: running };
    });

    return {
      customerId,
      openingBalance: 0,
      entries: mapped,
      closingBalance: running,
    };
  }

  getSupplierLedger(supplierId: string, financialYear: string) {
    const entries = this.supplierLedger.get(supplierId) ?? [];
    const filtered = entries.filter((entry) => this.getFinancialYear(new Date(entry.date)).label === financialYear);
    let running = 0;

    const mapped = filtered.map((entry) => {
      running += entry.amount;
      return { ...entry, balance: running };
    });

    return {
      supplierId,
      openingBalance: 0,
      entries: mapped,
      closingBalance: running,
    };
  }

  getInventoryValuation(shopId: string, financialYear: string) {
    const items = Array.from(this.inventoryItems.values()).filter((item) => item.financialYear === financialYear);
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = items.reduce((sum, item) => sum + item.lastValuation, 0);

    return {
      shopId,
      financialYear,
      totalUnits,
      totalValue,
      items: items.map((item) => ({
        sku: item.sku,
        name: item.name,
        quantity: item.quantity,
        unitCost: item.unitCost,
        totalValue: item.lastValuation,
      })),
    };
  }

  getInventoryItem(sku: string): InventoryItem {
    const item = this.inventoryItems.get(sku);
    if (!item) {
      throw new Error(`Inventory item ${sku} not found`);
    }
    return { ...item };
  }

  ensureInventoryItem(input: { sku: string; name: string; quantity: number; unitCost: number; accountId: string; financialYear: string }): InventoryItem {
    const existing = this.inventoryItems.get(input.sku);
    if (existing) {
      return existing;
    }

    const item: InventoryItem = {
      id: `inv-${Math.random().toString(16).slice(2, 10)}`,
      sku: input.sku,
      name: input.name,
      quantity: input.quantity,
      unitCost: input.unitCost,
      accountId: input.accountId,
      financialYear: input.financialYear,
      lastValuation: input.quantity * input.unitCost,
    };

    this.inventoryItems.set(input.sku, item);
    return { ...item };
  }

  applyInventoryMovement(input: {
    sku: string;
    qty: number;
    unitCost: number;
    type: InventoryMovementType;
    financialYear: string;
    accountId: string;
    name?: string;
  }): InventoryItem {
    const item = this.inventoryItems.get(input.sku) ?? this.ensureInventoryItem({
      sku: input.sku,
      name: input.name ?? input.sku,
      quantity: 0,
      unitCost: input.unitCost,
      accountId: input.accountId,
      financialYear: input.financialYear,
    });

    if (input.type === 'PURCHASE' || input.type === 'PURCHASE_RETURN' || input.type === 'ADJUSTMENT') {
      item.quantity += input.qty;
      item.unitCost = input.unitCost;
      item.lastValuation = item.quantity * item.unitCost;
    } else if (input.type === 'SALE' || input.type === 'SALES_RETURN' || input.type === 'WASTAGE') {
      item.quantity += input.type === 'SALE' ? -input.qty : input.qty;
      item.unitCost = input.unitCost || item.unitCost;
      item.lastValuation = item.quantity * item.unitCost;
    }

    this.inventoryItems.set(input.sku, { ...item });
    return { ...item };
  }

  recordSale(input: {
    date: Date;
    customerId: string;
    items: Array<{ sku: string; qty: number; unitPrice: number; unitCost: number }>;
    paymentMethod: PaymentMethod;
    accountIds: {
      cashAccountId: string;
      salesAccountId?: string;
      inventoryAccountId: string;
      expenseAccountId?: string;
    };
  }) {
    const financialYear = this.getFinancialYear(input.date).label;
    const totalSales = input.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
    const totalCost = input.items.reduce((sum, item) => sum + item.qty * item.unitCost, 0);

    for (const item of input.items) {
      this.applyInventoryMovement({
        sku: item.sku,
        qty: item.qty,
        unitCost: item.unitCost,
        type: 'SALE',
        financialYear,
        accountId: input.accountIds.inventoryAccountId,
        name: item.sku,
      });
    }

    const lines = [
      { accountId: input.accountIds.cashAccountId, side: 'DEBIT' as const, amount: totalSales, description: 'Cash/receivable from sale' },
      { accountId: input.accountIds.salesAccountId ?? input.accountIds.cashAccountId, side: 'CREDIT' as const, amount: totalSales, description: 'Sales revenue' },
      { accountId: input.accountIds.expenseAccountId ?? input.accountIds.inventoryAccountId, side: 'DEBIT' as const, amount: totalCost, description: 'Cost of goods sold' },
      { accountId: input.accountIds.inventoryAccountId, side: 'CREDIT' as const, amount: totalCost, description: 'Inventory reduction' },
    ];

    const journal = this.postJournal({
      referenceId: `SALE-${Date.now()}`,
      description: `Sale for ${input.customerId}`,
      date: input.date,
      financialYear,
      lines,
    });

    const ledger = this.customerLedger.get(input.customerId) ?? [];
    const running = ledger.reduce((sum, row) => sum + row.amount, 0) + totalSales;
    ledger.push({ customerId: input.customerId, referenceId: journal.referenceId, amount: totalSales, type: 'SALE', balance: running, date: input.date.toISOString() });
    this.customerLedger.set(input.customerId, ledger);

    this.cashRegisters.set(financialYear, [...(this.cashRegisters.get(financialYear) ?? []), { paymentMethod: input.paymentMethod, amount: totalSales, referenceId: journal.referenceId, date: input.date.toISOString() }]);

    return { ...journal, subtotal: totalSales, costOfGoodsSold: totalCost, status: 'POSTED' };
  }

  recordPurchase(input: {
    date: Date;
    supplierId: string;
    items: Array<{ sku: string; qty: number; unitCost: number }>;
    paymentMethod: PaymentMethod;
    accountIds: {
      cashAccountId: string;
      inventoryAccountId: string;
      payableAccountId: string;
    };
  }) {
    const financialYear = this.getFinancialYear(input.date).label;
    const totalCost = input.items.reduce((sum, item) => sum + item.qty * item.unitCost, 0);

    for (const item of input.items) {
      this.applyInventoryMovement({
        sku: item.sku,
        qty: item.qty,
        unitCost: item.unitCost,
        type: 'PURCHASE',
        financialYear,
        accountId: input.accountIds.inventoryAccountId,
        name: item.sku,
      });
    }

    const journal = this.postJournal({
      referenceId: `PURCHASE-${Date.now()}`,
      description: `Purchase from ${input.supplierId}`,
      date: input.date,
      financialYear,
      lines: [
        { accountId: input.accountIds.inventoryAccountId, side: 'DEBIT', amount: totalCost, description: 'Inventory purchase' },
        { accountId: input.accountIds.payableAccountId, side: 'CREDIT', amount: totalCost, description: 'Supplier payable' },
      ],
    });

    const ledger = this.supplierLedger.get(input.supplierId) ?? [];
    const running = ledger.reduce((sum, row) => sum + row.amount, 0) + totalCost;
    ledger.push({ supplierId: input.supplierId, referenceId: journal.referenceId, amount: totalCost, type: 'PURCHASE', balance: running, date: input.date.toISOString() });
    this.supplierLedger.set(input.supplierId, ledger);

    this.cashRegisters.set(financialYear, [...(this.cashRegisters.get(financialYear) ?? []), { paymentMethod: input.paymentMethod, amount: totalCost, referenceId: journal.referenceId, date: input.date.toISOString() }]);

    return { ...journal, totalCost, status: 'POSTED' };
  }

  recordSalesReturn(input: {
    date: Date;
    customerId: string;
    items: Array<{ sku: string; qty: number; unitPrice: number; unitCost: number }>;
    paymentMethod: PaymentMethod;
    accountIds: { cashAccountId: string; salesReturnAccountId?: string; inventoryAccountId: string };
  }) {
    const financialYear = this.getFinancialYear(input.date).label;
    const totalValue = input.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);

    for (const item of input.items) {
      this.applyInventoryMovement({
        sku: item.sku,
        qty: item.qty,
        unitCost: item.unitCost,
        type: 'SALES_RETURN',
        financialYear,
        accountId: input.accountIds.inventoryAccountId,
        name: item.sku,
      });
    }

    const costOfGoodsReturned = input.items.reduce((sum, item) => sum + item.qty * item.unitCost, 0);
    const journal = this.postJournal({
      referenceId: `SALE-RETURN-${Date.now()}`,
      description: `Sales return for ${input.customerId}`,
      date: input.date,
      financialYear,
      lines: [
        { accountId: input.accountIds.salesReturnAccountId ?? input.accountIds.cashAccountId, side: 'DEBIT', amount: totalValue, description: 'Sales returns' },
        { accountId: input.accountIds.cashAccountId, side: 'CREDIT', amount: totalValue, description: 'Cash refund to customer' },
        { accountId: input.accountIds.inventoryAccountId, side: 'DEBIT', amount: costOfGoodsReturned, description: 'Inventory restored' },
        { accountId: input.accountIds.inventoryAccountId, side: 'CREDIT', amount: costOfGoodsReturned, description: 'Cost of goods returned' },
      ],
    });

    const ledger = this.customerLedger.get(input.customerId) ?? [];
    const running = ledger.reduce((sum, row) => sum + row.amount, 0) - totalValue;
    ledger.push({ customerId: input.customerId, referenceId: journal.referenceId, amount: -totalValue, type: 'RETURN', balance: running, date: input.date.toISOString() });
    this.customerLedger.set(input.customerId, ledger);

    return { ...journal, totalValue, status: 'POSTED' };
  }

  recordPayment(input: { date: Date; partyId: string; partyType: 'CUSTOMER' | 'SUPPLIER'; amount: number; paymentMethod: PaymentMethod; accountId: string; cashAccountId?: string; }) {
    const financialYear = this.getFinancialYear(input.date).label;
    const journal = this.postJournal({
      referenceId: `PAYMENT-${Date.now()}`,
      description: `${input.partyType} payment`,
      date: input.date,
      financialYear,
      lines: [
        { accountId: input.cashAccountId ?? input.accountId, side: 'CREDIT', amount: input.amount, description: `Cash paid via ${input.paymentMethod}` },
        { accountId: input.accountId, side: 'DEBIT', amount: input.amount, description: `${input.partyType} settlement` },
      ],
    });

    return { ...journal, status: 'POSTED', amount: input.amount };
  }

  recordExpense(input: { date: Date; description: string; amount: number; expenseAccountId: string; paymentAccountId: string; paymentMethod: PaymentMethod; }) {
    const financialYear = this.getFinancialYear(input.date).label;
    return this.postJournal({
      referenceId: `EXPENSE-${Date.now()}`,
      description: input.description,
      date: input.date,
      financialYear,
      lines: [
        { accountId: input.expenseAccountId, side: 'DEBIT', amount: input.amount, description: input.description },
        { accountId: input.paymentAccountId, side: 'CREDIT', amount: input.amount, description: `Expense paid via ${input.paymentMethod}` },
      ],
    });
  }

  recordCustomerCredit(input: { date: Date; customerId: string; amount: number; accountId: string }) {
    const financialYear = this.getFinancialYear(input.date).label;
    const ledger = this.customerLedger.get(input.customerId) ?? [];
    const running = ledger.reduce((sum, row) => sum + row.amount, 0) + input.amount;
    ledger.push({ customerId: input.customerId, referenceId: `CREDIT-${Date.now()}`, amount: input.amount, type: 'CREDIT', balance: running, date: input.date.toISOString() });
    this.customerLedger.set(input.customerId, ledger);
    return { customerId: input.customerId, amount: input.amount, accountId: input.accountId, financialYear, balance: running };
  }

  recordSupplierPayable(input: { date: Date; supplierId: string; amount: number; accountId: string }) {
    const financialYear = this.getFinancialYear(input.date).label;
    const ledger = this.supplierLedger.get(input.supplierId) ?? [];
    const running = ledger.reduce((sum, row) => sum + row.amount, 0) + input.amount;
    ledger.push({ supplierId: input.supplierId, referenceId: `PAYABLE-${Date.now()}`, amount: input.amount, type: 'CREDIT', balance: running, date: input.date.toISOString() });
    this.supplierLedger.set(input.supplierId, ledger);
    return { supplierId: input.supplierId, amount: input.amount, accountId: input.accountId, financialYear, balance: running };
  }

  recordStockAdjustment(input: { date: Date; sku: string; qty: number; unitCost: number; accountId: string; reason: string; financialYear?: string }) {
    const financialYear = input.financialYear ?? this.getFinancialYear(input.date).label;
    return this.applyInventoryMovement({
      sku: input.sku,
      qty: input.qty,
      unitCost: input.unitCost,
      type: 'ADJUSTMENT',
      financialYear,
      accountId: input.accountId,
      name: input.sku,
    });
  }

  recordWastage(input: { date: Date; sku: string; qty: number; unitCost: number; accountId: string; reason: string; financialYear?: string }) {
    const financialYear = input.financialYear ?? this.getFinancialYear(input.date).label;
    return this.applyInventoryMovement({
      sku: input.sku,
      qty: input.qty,
      unitCost: input.unitCost,
      type: 'WASTAGE',
      financialYear,
      accountId: input.accountId,
      name: input.sku,
    });
  }

  closeFinancialYear(financialYear: string) {
    const fy = this.ensureFinancialYear(financialYear);
    fy.locked = true;
    const total = this.getChartOfAccounts(financialYear).reduce((sum, account) => sum + account.currentBalance, 0);
    fy.closingBalance = total;
    return { ...fy, total };
  }

  compareYearOverYear(currentYear: string, previousYear: string): ReportComparison {
    const current = this.getProfitAndLoss(currentYear);
    const previous = this.getProfitAndLoss(previousYear);
    return {
      currentYear,
      previousYear,
      changes: [
        { label: 'Revenue', current: current.revenue, previous: previous.revenue, delta: current.revenue - previous.revenue },
        { label: 'Expenses', current: current.expenses, previous: previous.expenses, delta: current.expenses - previous.expenses },
        { label: 'Net Profit', current: current.netProfit, previous: previous.netProfit, delta: current.netProfit - previous.netProfit },
      ],
    };
  }

  getCashRegister(financialYear: string) {
    return this.cashRegisters.get(financialYear) ?? [];
  }

  getBankReconciliation(financialYear: string) {
    const entries = this.getCashRegister(financialYear);
    return {
      financialYear,
      bankEntries: entries.filter((entry) => entry.paymentMethod === 'NET_BANKING' || entry.paymentMethod === 'CARD'),
      cleared: entries.filter((entry) => entry.paymentMethod === 'NET_BANKING' || entry.paymentMethod === 'CARD').reduce((sum, entry) => sum + entry.amount, 0),
      uncleared: 0,
    };
  }

  getGstSummary(financialYear: string) {
    const entries = this.getJournalEntries(financialYear);
    const outputTax = entries.filter((entry) => entry.description.includes('Sale') || entry.description.includes('sales')).reduce((sum, entry) => sum + entry.debitTotal * 0.18, 0);
    const inputTax = entries.filter((entry) => entry.description.includes('Purchase') || entry.description.includes('purchase')).reduce((sum, entry) => sum + entry.creditTotal * 0.18, 0);
    return {
      financialYear,
      outputTax,
      inputTax,
      netTax: outputTax - inputTax,
    };
  }

  exportPdfReport(financialYear: string) {
    return {
      financialYear,
      documentType: 'PDF',
      filename: `dukaan360-financials-${financialYear}.pdf`,
      generatedAt: new Date().toISOString(),
      summary: {
        trialBalance: this.getTrialBalance(financialYear),
        profitAndLoss: this.getProfitAndLoss(financialYear),
        balanceSheet: this.getBalanceSheet(financialYear),
      },
    };
  }

  exportExcelReport(financialYear: string) {
    return {
      financialYear,
      documentType: 'EXCEL',
      filename: `dukaan360-financials-${financialYear}.xlsx`,
      sheets: [
        { name: 'Trial Balance', data: this.getTrialBalance(financialYear).rows },
        { name: 'Profit & Loss', data: [this.getProfitAndLoss(financialYear)] },
        { name: 'Balance Sheet', data: [this.getBalanceSheet(financialYear)] },
      ],
    };
  }

  private seedChartOfAccounts(financialYear: string) {
    const accounts = [
      { code: '1001', name: 'Cash', type: 'ASSET' as const, category: 'CURRENT_ASSET', openingBalance: 0 },
      { code: '1002', name: 'Bank', type: 'ASSET' as const, category: 'BANK', openingBalance: 0 },
      { code: '1201', name: 'Inventory', type: 'ASSET' as const, category: 'INVENTORY', openingBalance: 0 },
      { code: '1301', name: 'Receivables', type: 'ASSET' as const, category: 'CURRENT_ASSET', openingBalance: 0 },
      { code: '2101', name: 'Supplier Payable', type: 'LIABILITY' as const, category: 'CURRENT_LIABILITY', openingBalance: 0 },
      { code: '2201', name: 'Customer Credit', type: 'LIABILITY' as const, category: 'CURRENT_LIABILITY', openingBalance: 0 },
      { code: '3001', name: 'Capital', type: 'EQUITY' as const, category: 'OWNER_EQUITY', openingBalance: 0 },
      { code: '4001', name: 'Sales', type: 'REVENUE' as const, category: 'SALES', openingBalance: 0 },
      { code: '4002', name: 'Sales Returns', type: 'REVENUE' as const, category: 'SALES_RETURN', openingBalance: 0 },
      { code: '5001', name: 'Cost of Goods Sold', type: 'EXPENSE' as const, category: 'DIRECT_EXPENSE', openingBalance: 0 },
      { code: '5002', name: 'General Expenses', type: 'EXPENSE' as const, category: 'OPERATING_EXPENSE', openingBalance: 0 },
    ];

    for (const account of accounts) {
      this.createAccount({
        code: account.code,
        name: account.name,
        type: account.type,
        category: account.category,
        financialYear,
        openingBalance: account.openingBalance,
      });
    }
  }
}

export const accountingEngine = new AccountingEngine();
