/** First part of every query key in the app. */
export type QueryName =
    | 'accounts'
    | 'alerts'
    | 'audit-log'
    | 'batches'
    | 'closings'
    | 'customers'
    | 'expense-categories'
    | 'employees'
    | 'finished-stock'
    | 'inspections'
    | 'ledger'
    | 'lines'
    | 'materials'
    | 'models'
    | 'movements'
    | 'orders'
    | 'overview'
    | 'payments'
    | 'payroll-runs'
    | 'production-logs'
    | 'reports'
    | 'session'
    | 'settings'
    | 'sizePlan'
    | 'sizeTemplates'
    | 'supplier-bills'
    | 'suppliers'
    | 'users';

/*
 * What a write changes. Only these are downloaded again, which keeps Supabase egress low.
 * A new screen that reads a table must be added to the groups that write it.
 */

/** Raw material balances and everything that shows them. */
export const MATERIAL_STOCK: QueryName[] = ['materials', 'movements', 'alerts', 'overview'];
/** Production batches and the screens that summarise them. */
export const BATCHES: QueryName[] = ['batches', 'alerts', 'overview'];
/** Model and colorway names, which other lists carry with their rows. */
export const CATALOG: QueryName[] = ['models', 'orders', 'batches', 'inspections', 'overview'];

/** Anything that moves money: ledger, balances, closings, reports and the audit trail. */
export const BOOKS: QueryName[] = [
    'accounts',
    'ledger',
    'closings',
    'reports',
    'supplier-bills',
    'audit-log',
];
