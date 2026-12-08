/** First part of every query key in the app. */
export type QueryName =
    | 'alerts'
    | 'batches'
    | 'customers'
    | 'employees'
    | 'finished-stock'
    | 'inspections'
    | 'lines'
    | 'materials'
    | 'models'
    | 'movements'
    | 'orders'
    | 'overview'
    | 'payments'
    | 'payroll-runs'
    | 'production-logs'
    | 'session'
    | 'settings'
    | 'sizePlan'
    | 'sizeTemplates'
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
