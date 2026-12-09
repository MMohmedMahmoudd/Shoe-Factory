/** Error codes raised by the database functions; each has a message in `errors`. */
const ERROR_KEYS = [
    'not_allowed',
    'not_found',
    'invalid_quantity',
    'invalid_type',
    'insufficient_stock',
    'insufficient_material',
    'empty_batch',
    'batch_closed',
    'final_stage',
    'not_final_stage',
    'qc_required',
    'exceeds_good_pairs',
    'action_required',
    'empty_order',
    'order_locked',
    'invalid_transition',
    'overpayment',
    'payroll_locked',
    'nothing_to_pay',
    'last_admin',
    'wrong_size_kind',
    'size_kind_locked',
    'day_closed',
    'insufficient_funds',
    'account_inactive',
    'account_required',
    'account_in_use',
    'future_date',
    'same_account',
    'note_required',
    'not_reversible',
    'already_reversed',
    'already_paid',
    'supplier_required',
    'not_latest_closing',
] as const;

export type ErrorKey = (typeof ERROR_KEYS)[number] | 'duplicate' | 'in_use' | 'invalid' | 'generic';

export function toErrorKey(error: unknown): { key: ErrorKey; detail: string } {
    const {
        message = '',
        code = '',
        details = '',
    } = (error ?? {}) as { message?: string; code?: string; details?: string | null };
    const detail = details ?? '';
    const known = ERROR_KEYS.find((key) => key === message);

    if (known) return { key: known, detail };
    if (code === '23505') return { key: 'duplicate', detail: '' };
    if (code === '23503') return { key: 'in_use', detail: '' };
    if (code === '23514' || code === '22P02') return { key: 'invalid', detail: '' };
    if (code === '42501') return { key: 'not_allowed', detail: '' };
    return { key: 'generic', detail: '' };
}
