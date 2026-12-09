import { supabase, unwrap } from '@/shared/lib/supabase/client';

type Num = number | string;

export const fetchAccountSummary = (from: string, to: string) =>
    unwrap<
        {
            account_id: string;
            name: string;
            kind: 'cash' | 'bank';
            opening: Num;
            total_in: Num;
            total_out: Num;
            closing: Num;
        }[]
    >(supabase().rpc('report_account_summary', { p_from: from, p_to: to }));

export const fetchCashflow = (from: string, to: string) =>
    unwrap<
        {
            direction: 'in' | 'out';
            source: string;
            category: string;
            entries: Num;
            total: Num;
        }[]
    >(supabase().rpc('report_cashflow', { p_from: from, p_to: to }));

export const fetchReceivables = () =>
    unwrap<{ customer_id: string; name: string; invoiced: Num; paid: Num; owed: Num }[]>(
        supabase().rpc('report_receivables'),
    );

export const fetchSupplierBalances = () =>
    unwrap<
        {
            supplier_id: string;
            name: string;
            billed: Num;
            paid: Num;
            owed: Num;
            oldest_due: string | null;
        }[]
    >(supabase().rpc('report_supplier_balances'));
