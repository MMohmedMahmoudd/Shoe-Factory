import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type {
    AccountRow,
    CategoryRow,
    LedgerFilters,
    LedgerRow,
    SummaryRow,
} from '../types/accounts.types';

/** The ledger is capped: older entries are reached by narrowing the date range. */
const LEDGER_CAP = 300;

export const fetchAccountRows = () =>
    unwrap<AccountRow[]>(supabase().from('accounts').select('*').order('created_at'));

export const fetchSummary = (from: string, to: string) =>
    unwrap<SummaryRow[]>(supabase().rpc('report_account_summary', { p_from: from, p_to: to }));

export const fetchCategories = () =>
    unwrap<CategoryRow[]>(supabase().from('expense_categories').select('*').order('name'));

export function fetchLedger(filters: LedgerFilters) {
    let query = supabase()
        .from('cash_transactions')
        .select(
            'id, direction, amount, source, description, txn_date, created_at, reverses_id, ' +
                'accounts(name), expense_categories(name), suppliers(name)',
        );
    if (filters.accountId !== 'all') query = query.eq('account_id', filters.accountId);
    if (filters.direction !== 'all') query = query.eq('direction', filters.direction);
    if (filters.source !== 'all') query = query.eq('source', filters.source);
    if (filters.from) query = query.gte('txn_date', filters.from);
    if (filters.to) query = query.lte('txn_date', filters.to);
    return unwrap<LedgerRow[]>(
        query
            .order('txn_date', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(LEDGER_CAP),
    );
}

export const saveAccountRpc = (args: {
    p_id: string | null;
    p_name: string;
    p_kind: string;
    p_opening: number;
    p_active: boolean;
}) => unwrap<string>(supabase().rpc('save_account', args));

export const saveCategoryRpc = (args: {
    p_id: string | null;
    p_name: string;
    p_is_income: boolean;
    p_active: boolean;
}) => unwrap<string>(supabase().rpc('save_expense_category', args));

type EntryArgs = {
    p_account: string;
    p_category: string;
    p_amount: number;
    p_description: string;
    p_date: string;
};

export const addExpenseRpc = (args: EntryArgs) =>
    unwrap<string>(supabase().rpc('add_expense', args));

export const addIncomeRpc = (args: EntryArgs) => unwrap<string>(supabase().rpc('add_income', args));

export const transferRpc = (args: {
    p_from: string;
    p_to: string;
    p_amount: number;
    p_description: string;
    p_date: string;
}) => unwrap<null>(supabase().rpc('transfer_funds', args));

export const reverseRpc = (args: { p_id: string; p_reason: string }) =>
    unwrap<string>(supabase().rpc('reverse_transaction', args));
