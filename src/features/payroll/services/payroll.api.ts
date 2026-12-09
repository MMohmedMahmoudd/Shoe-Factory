import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { EmployeeRow, PayrollRunRow, ProductionLogRow } from '../types/payroll.types';

const PAGE = 1000;

export const fetchEmployees = () =>
    unwrap<EmployeeRow[]>(supabase().from('employees').select('*').order('code'));

/** `code` is left out for a new employee so the database numbers it. */
export const upsertEmployee = (
    row: Omit<EmployeeRow, 'id' | 'code'> & { code?: string },
    id?: string,
) => {
    const table = supabase().from('employees');
    return unwrap<null>(id ? table.update(row).eq('id', id) : table.insert(row));
};

/** Every log of the period, read in pages because the API caps one response. */
export async function fetchLogs(start: string, end: string): Promise<ProductionLogRow[]> {
    const rows: ProductionLogRow[] = [];
    for (let from = 0; ; from += PAGE) {
        const page = await unwrap<ProductionLogRow[]>(
            supabase()
                .from('production_logs')
                .select('*')
                .gte('work_date', start)
                .lte('work_date', end)
                .order('id')
                .range(from, from + PAGE - 1),
        );
        rows.push(...page);
        if (page.length < PAGE) return rows;
    }
}

export const saveProductionLogRpc = (args: {
    p_employee_id: string;
    p_work_date: string;
    p_pairs: number;
    p_deduction: number;
    p_note: string;
}) => unwrap<null>(supabase().rpc('save_production_log', args));

export const createPayrollRunRpc = (args: { p_start: string; p_end: string }) =>
    unwrap<string>(supabase().rpc('create_payroll_run', args));

export const fetchPayrollRuns = () =>
    unwrap<PayrollRunRow[]>(
        supabase()
            .from('payroll_runs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50),
    );

export const payPayrollRunRpc = (args: { p_run_id: string; p_account_id: string }) =>
    unwrap<null>(supabase().rpc('pay_payroll_run', args));
