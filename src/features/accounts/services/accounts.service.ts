import { isoDate } from '@/shared/lib/date';
import * as api from './accounts.api';
import type {
    Account,
    AccountInput,
    ExpenseCategory,
    LedgerEntry,
    LedgerFilters,
} from '../types/accounts.types';

/** Balances come from the database report: opening balance plus every entry up to today. */
export async function getAccounts(): Promise<Account[]> {
    const today = new Date();
    const [rows, summary] = await Promise.all([
        api.fetchAccountRows(),
        api.fetchSummary(`${today.getFullYear()}-01-01`, isoDate(today)),
    ]);
    const closing = new Map(summary.map((row) => [row.account_id, Number(row.closing)]));

    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        kind: row.kind,
        openingBalance: Number(row.opening_balance),
        isActive: row.is_active,
        balance: closing.get(row.id) ?? Number(row.opening_balance),
    }));
}

export const saveAccount = (input: AccountInput, id?: string) =>
    api.saveAccountRpc({
        p_id: id ?? null,
        p_name: input.name,
        p_kind: input.kind,
        p_opening: input.openingBalance,
        p_active: input.isActive,
    });

export async function getCategories(): Promise<ExpenseCategory[]> {
    const rows = await api.fetchCategories();
    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        isIncome: row.is_income,
        isActive: row.is_active,
    }));
}

export const saveCategory = (input: Omit<ExpenseCategory, 'id'>, id?: string) =>
    api.saveCategoryRpc({
        p_id: id ?? null,
        p_name: input.name,
        p_is_income: input.isIncome,
        p_active: input.isActive,
    });

export async function getLedger(filters: LedgerFilters): Promise<LedgerEntry[]> {
    const rows = await api.fetchLedger(filters);
    const reversed = new Set(rows.map((row) => row.reverses_id).filter(Boolean));

    return rows.map((row) => ({
        id: row.id,
        direction: row.direction,
        amount: Number(row.amount),
        source: row.source,
        description: row.description,
        date: row.txn_date,
        account: row.accounts?.name ?? '',
        category: row.expense_categories?.name ?? '',
        supplier: row.suppliers?.name ?? '',
        isReversal: row.source === 'reversal',
        isReversed: reversed.has(row.id),
    }));
}

type Entry = {
    accountId: string;
    categoryId: string;
    amount: number;
    description: string;
    date: string;
};

const entryArgs = (input: Entry) => ({
    p_account: input.accountId,
    p_category: input.categoryId,
    p_amount: input.amount,
    p_description: input.description,
    p_date: input.date,
});

export const addExpense = (input: Entry) => api.addExpenseRpc(entryArgs(input));
export const addIncome = (input: Entry) => api.addIncomeRpc(entryArgs(input));

export const transferFunds = (input: {
    fromId: string;
    toId: string;
    amount: number;
    description: string;
    date: string;
}) =>
    api.transferRpc({
        p_from: input.fromId,
        p_to: input.toId,
        p_amount: input.amount,
        p_description: input.description,
        p_date: input.date,
    });

export const reverseTransaction = (input: { id: string; reason: string }) =>
    api.reverseRpc({ p_id: input.id, p_reason: input.reason });
