export const ACCOUNT_KINDS = ['cash', 'bank'] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const SOURCES = [
    'order_payment',
    'supplier_payment',
    'material_purchase',
    'payroll',
    'expense',
    'income',
    'transfer_in',
    'transfer_out',
    'reversal',
] as const;
export type Source = (typeof SOURCES)[number];

/** Entries a person may cancel; the others are cancelled where they were created. */
export const REVERSIBLE_SOURCES: Source[] = [
    'expense',
    'income',
    'supplier_payment',
    'material_purchase',
];

export type Account = {
    id: string;
    name: string;
    kind: AccountKind;
    openingBalance: number;
    isActive: boolean;
    balance: number;
};

export type AccountInput = {
    name: string;
    kind: AccountKind;
    openingBalance: number;
    isActive: boolean;
};

export type ExpenseCategory = {
    id: string;
    name: string;
    isIncome: boolean;
    isActive: boolean;
};

export type AccountRow = {
    id: string;
    name: string;
    kind: AccountKind;
    opening_balance: number | string;
    is_active: boolean;
};

export type SummaryRow = { account_id: string; closing: number | string };

export type CategoryRow = {
    id: string;
    name: string;
    is_income: boolean;
    is_active: boolean;
};

export type LedgerRow = {
    id: string;
    direction: 'in' | 'out';
    amount: number | string;
    source: Source;
    description: string;
    txn_date: string;
    created_at: string;
    reverses_id: string | null;
    accounts: { name: string } | null;
    expense_categories: { name: string } | null;
    suppliers: { name: string } | null;
};

export type LedgerEntry = {
    id: string;
    direction: 'in' | 'out';
    amount: number;
    source: Source;
    description: string;
    date: string;
    account: string;
    category: string;
    supplier: string;
    isReversal: boolean;
    isReversed: boolean;
};

export type LedgerFilters = {
    accountId: string;
    direction: 'all' | 'in' | 'out';
    source: 'all' | Source;
    from: string;
    to: string;
};
