import { addDays, isoDate } from '@/shared/lib/date';
import * as api from './reports.api';
import type {
    AccountSummary,
    CashflowRow,
    DateRange,
    Receivable,
    SupplierBalance,
    TxnSource,
} from '../types/reports.types';

export async function getAccountSummary({ from, to }: DateRange): Promise<AccountSummary[]> {
    const rows = await api.fetchAccountSummary(from, to);
    return rows.map((row) => ({
        accountId: row.account_id,
        name: row.name,
        kind: row.kind,
        opening: Number(row.opening),
        totalIn: Number(row.total_in),
        totalOut: Number(row.total_out),
        closing: Number(row.closing),
    }));
}

export async function getCashflow({ from, to }: DateRange): Promise<CashflowRow[]> {
    const rows = await api.fetchCashflow(from, to);
    return rows.map((row) => ({
        direction: row.direction,
        source: row.source as TxnSource,
        category: row.category,
        entries: Number(row.entries),
        total: Number(row.total),
    }));
}

export async function getReceivables(): Promise<Receivable[]> {
    const rows = await api.fetchReceivables();
    return rows.map((row) => ({
        customerId: row.customer_id,
        name: row.name,
        invoiced: Number(row.invoiced),
        paid: Number(row.paid),
        owed: Number(row.owed),
    }));
}

export async function getSupplierBalances(): Promise<SupplierBalance[]> {
    const rows = await api.fetchSupplierBalances();
    return rows.map((row) => ({
        supplierId: row.supplier_id,
        name: row.name,
        billed: Number(row.billed),
        paid: Number(row.paid),
        owed: Number(row.owed),
        oldestDue: row.oldest_due,
    }));
}

export type Preset = 'today' | 'thisMonth' | 'lastMonth' | 'thisYear';
export const PRESETS: Preset[] = ['today', 'thisMonth', 'lastMonth', 'thisYear'];

export function presetRange(preset: Preset, now = new Date()): DateRange {
    const year = now.getFullYear();
    const month = now.getMonth();
    switch (preset) {
        case 'today':
            return { from: isoDate(now), to: isoDate(now) };
        case 'thisMonth':
            return { from: isoDate(new Date(year, month, 1)), to: isoDate(now) };
        case 'lastMonth':
            return {
                from: isoDate(new Date(year, month - 1, 1)),
                to: isoDate(addDays(-1, new Date(year, month, 1))),
            };
        case 'thisYear':
            return { from: isoDate(new Date(year, 0, 1)), to: isoDate(now) };
    }
}
