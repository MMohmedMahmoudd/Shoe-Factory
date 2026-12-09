import { addDays, isoDate } from '@/shared/lib/date';
import * as api from './payroll.api';
import type { Employee, EmployeeInput, PayrollRun, ProductionLog } from '../types/payroll.types';

/** Same rule as the database: a day never goes negative. */
export const netPay = (pairs: number, rate: number, deduction: number) =>
    Math.max(pairs * rate - deduction, 0);

/** The factory week runs Saturday to Friday. */
export function currentWeek(today = new Date()) {
    const start = addDays(-((today.getDay() + 1) % 7), today);
    return { start: isoDate(start), end: isoDate(addDays(6, start)) };
}

export type PeriodTotal = {
    days: number;
    pairs: number;
    deductions: number;
    net: number;
    unpaidNet: number;
};

export function totalsByEmployee(logs: ProductionLog[]): Map<string, PeriodTotal> {
    const totals = new Map<string, PeriodTotal>();

    for (const log of logs) {
        const total = totals.get(log.employeeId) ?? {
            days: 0,
            pairs: 0,
            deductions: 0,
            net: 0,
            unpaidNet: 0,
        };
        const net = netPay(log.pairs, log.ratePerPair, log.deduction);
        total.days += 1;
        total.pairs += log.pairs;
        total.deductions += log.deduction;
        total.net += net;
        if (!log.isPaid) total.unpaidNet += net;
        totals.set(log.employeeId, total);
    }

    return totals;
}

export async function getEmployees(): Promise<Employee[]> {
    const rows = await api.fetchEmployees();
    return rows.map((row) => ({
        id: row.id,
        code: row.code,
        fullName: row.full_name,
        department: row.department,
        ratePerPair: Number(row.rate_per_pair),
        phone: row.phone,
        nationalId: row.national_id,
        hiredOn: row.hired_on ?? '',
        isActive: row.is_active,
    }));
}

export async function saveEmployee(input: EmployeeInput, id?: string): Promise<void> {
    await api.upsertEmployee(
        {
            ...(input.code ? { code: input.code } : {}),
            full_name: input.fullName,
            department: input.department,
            rate_per_pair: input.ratePerPair,
            phone: input.phone,
            national_id: input.nationalId,
            hired_on: input.hiredOn || null,
            is_active: input.isActive,
        },
        id,
    );
}

export async function getLogs(start: string, end: string): Promise<ProductionLog[]> {
    const rows = await api.fetchLogs(start, end);
    return rows.map((row) => ({
        id: row.id,
        employeeId: row.employee_id,
        workDate: row.work_date,
        pairs: row.pairs,
        ratePerPair: Number(row.rate_per_pair),
        deduction: Number(row.deduction),
        note: row.note,
        isPaid: row.payroll_run_id !== null,
    }));
}

export async function saveLog(input: {
    employeeId: string;
    workDate: string;
    pairs: number;
    deduction: number;
    note: string;
}): Promise<void> {
    await api.saveProductionLogRpc({
        p_employee_id: input.employeeId,
        p_work_date: input.workDate,
        p_pairs: input.pairs,
        p_deduction: input.deduction,
        p_note: input.note,
    });
}

export async function closePayrollRun(period: { start: string; end: string }): Promise<void> {
    await api.createPayrollRunRpc({ p_start: period.start, p_end: period.end });
}

export async function getPayrollRuns(): Promise<PayrollRun[]> {
    const rows = await api.fetchPayrollRuns();
    return rows.map((row) => ({
        id: row.id,
        periodStart: row.period_start,
        periodEnd: row.period_end,
        totalPairs: row.total_pairs,
        totalDeductions: Number(row.total_deductions),
        totalNet: Number(row.total_net),
        createdAt: row.created_at,
        paidOn: row.paid_on,
    }));
}

export async function payRun(input: { runId: string; accountId: string }): Promise<void> {
    await api.payPayrollRunRpc({ p_run_id: input.runId, p_account_id: input.accountId });
}
