import * as api from './closing.api';
import type { Closing, DaySheet, SourceTotal } from '../types/closing.types';

export async function getDaySheet(accountId: string, date: string): Promise<DaySheet> {
    const [summary, rows] = await Promise.all([
        api.fetchDaySummary(date),
        api.fetchDayTransactions(accountId, date),
    ]);
    const mine = summary.find((row) => row.account_id === accountId);
    const groups = new Map<string, SourceTotal>();

    for (const row of rows) {
        const key = `${row.direction}:${row.source}`;
        const group = groups.get(key) ?? {
            source: row.source,
            direction: row.direction,
            total: 0,
            entries: 0,
        };
        group.total += Number(row.amount);
        group.entries += 1;
        groups.set(key, group);
    }

    return {
        opening: Number(mine?.opening ?? 0),
        totalIn: Number(mine?.total_in ?? 0),
        totalOut: Number(mine?.total_out ?? 0),
        expected: Number(mine?.closing ?? 0),
        bySource: [...groups.values()].sort((a, b) => a.direction.localeCompare(b.direction)),
    };
}

export async function getClosings(): Promise<Closing[]> {
    const rows = await api.fetchClosings();
    // Rows are newest first, so the first one seen per account is its latest closing.
    const seen = new Set<string>();

    return rows.map((row) => {
        const isLatest = !seen.has(row.account_id);
        seen.add(row.account_id);
        return {
            id: row.id,
            accountId: row.account_id,
            account: row.accounts?.name ?? '',
            date: row.close_date,
            expected: Number(row.expected),
            counted: Number(row.counted),
            variance: Number(row.variance),
            totalIn: Number(row.total_in),
            totalOut: Number(row.total_out),
            note: row.note,
            isLatest,
        };
    });
}

export const closeDay = (input: {
    accountId: string;
    date: string;
    counted: number;
    note: string;
}) =>
    api.closeDayRpc({
        p_account: input.accountId,
        p_date: input.date,
        p_counted: input.counted,
        p_note: input.note,
    });

export const reopenDay = (closingId: string) => api.reopenDayRpc({ p_closing_id: closingId });
