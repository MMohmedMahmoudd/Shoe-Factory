export type SourceTotal = {
    source: string;
    direction: 'in' | 'out';
    total: number;
    entries: number;
};

export type DaySheet = {
    opening: number;
    totalIn: number;
    totalOut: number;
    expected: number;
    bySource: SourceTotal[];
};

export type Closing = {
    id: string;
    accountId: string;
    account: string;
    date: string;
    expected: number;
    counted: number;
    variance: number;
    totalIn: number;
    totalOut: number;
    note: string;
    isLatest: boolean;
};

export type SummaryRow = {
    opening: number | string;
    total_in: number | string;
    total_out: number | string;
    closing: number | string;
    account_id: string;
};

export type DayTxnRow = { source: string; direction: 'in' | 'out'; amount: number | string };

export type ClosingRow = {
    id: string;
    account_id: string;
    close_date: string;
    expected: number | string;
    counted: number | string;
    variance: number | string;
    total_in: number | string;
    total_out: number | string;
    note: string;
    accounts: { name: string } | null;
};
