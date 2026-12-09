import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { ClosingRow, DayTxnRow, SummaryRow } from '../types/closing.types';

export const fetchDaySummary = (date: string) =>
    unwrap<SummaryRow[]>(supabase().rpc('report_account_summary', { p_from: date, p_to: date }));

export const fetchDayTransactions = (accountId: string, date: string) =>
    unwrap<DayTxnRow[]>(
        supabase()
            .from('cash_transactions')
            .select('source, direction, amount')
            .eq('account_id', accountId)
            .eq('txn_date', date)
            .limit(2000),
    );

export const fetchClosings = () =>
    unwrap<ClosingRow[]>(
        supabase()
            .from('daily_closings')
            .select('*, accounts(name)')
            .order('close_date', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(60),
    );

export const closeDayRpc = (args: {
    p_account: string;
    p_date: string;
    p_counted: number;
    p_note: string;
}) => unwrap<string>(supabase().rpc('close_day', args));

export const reopenDayRpc = (args: { p_closing_id: string }) =>
    unwrap<null>(supabase().rpc('reopen_day', args));
