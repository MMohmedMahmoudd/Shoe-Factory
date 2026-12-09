export type AccountSummary = {
    accountId: string;
    name: string;
    kind: 'cash' | 'bank';
    opening: number;
    totalIn: number;
    totalOut: number;
    closing: number;
};

export const TXN_SOURCES = [
    'order_payment',
    'supplier_payment',
    'material_purchase',
    'payroll',
    'expense',
    'income',
    'reversal',
] as const;
export type TxnSource = (typeof TXN_SOURCES)[number] | 'transfer_in' | 'transfer_out';

export type CashflowRow = {
    direction: 'in' | 'out';
    source: TxnSource;
    category: string;
    entries: number;
    total: number;
};

export type Receivable = {
    customerId: string;
    name: string;
    invoiced: number;
    paid: number;
    owed: number;
};

export type SupplierBalance = {
    supplierId: string;
    name: string;
    billed: number;
    paid: number;
    owed: number;
    oldestDue: string | null;
};

export type DateRange = { from: string; to: string };
