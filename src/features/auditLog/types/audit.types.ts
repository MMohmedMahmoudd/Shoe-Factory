export const AUDIT_TABLES = [
    'accounts',
    'expense_categories',
    'cash_transactions',
    'supplier_bills',
    'daily_closings',
    'order_payments',
    'payroll_runs',
    'sales_orders',
    'customers',
    'suppliers',
    'materials',
    'shoe_models',
    'employees',
    'production_batches',
] as const;
export type AuditTable = (typeof AUDIT_TABLES)[number];

export const AUDIT_ACTIONS = ['insert', 'update', 'delete'] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export type AuditRow = {
    id: number;
    table_name: string;
    record_id: string;
    action: AuditAction;
    actor: string | null;
    old_data: Record<string, unknown> | null;
    new_data: Record<string, unknown> | null;
    created_at: string;
};

export type AuditFilters = {
    table: 'all' | AuditTable;
    action: 'all' | AuditAction;
    from: string;
    to: string;
};
