'use client';

import { useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { downloadCsv } from '@/shared/lib/csv';
import { useCashflow } from '../hooks/useReports';
import type { CashflowRow, DateRange } from '../types/reports.types';
import ReportToolbar from './ReportToolbar';

export default function CashflowReport({ range }: { range: DateRange }) {
    const t = useTranslations('reports');
    const format = useFormat();
    const query = useCashflow(range);
    const rows = query.data ?? [];
    const income = rows.filter((row) => row.direction === 'in');
    const spending = rows.filter((row) => row.direction === 'out');
    const total = (list: CashflowRow[]) => list.reduce((sum, row) => sum + row.total, 0);
    const net = total(income) - total(spending);
    const label = (row: CashflowRow) =>
        row.category
            ? `${t(`sources.${row.source}`)} — ${row.category}`
            : t(`sources.${row.source}`);

    const exportCsv = () =>
        downloadCsv(`cashflow-${range.from}-${range.to}.csv`, [
            [t('cashflow.type'), t('cashflow.item'), t('cashflow.entries'), t('cashflow.total')],
            ...rows.map((row) => [
                t(`cashflow.${row.direction}`),
                label(row),
                row.entries,
                row.total,
            ]),
            [t('cashflow.net'), '', '', net],
        ]);

    const section = (title: string, list: CashflowRow[], tone: string) => (
        <>
            <tr className="bg-surface-2">
                <Td colSpan={3} className="font-semibold">
                    {title}
                </Td>
            </tr>
            {list.map((row) => (
                <tr key={`${row.direction}-${row.source}-${row.category}`}>
                    <Td>{label(row)}</Td>
                    <Td className="tabular-nums">{format.number(row.entries)}</Td>
                    <Td className={`tabular-nums ${tone}`}>{format.money(row.total)}</Td>
                </tr>
            ))}
            <tr>
                <Td className="font-semibold">{t('total')}</Td>
                <Td />
                <Td className={`font-semibold tabular-nums ${tone}`}>
                    {format.money(total(list))}
                </Td>
            </tr>
        </>
    );

    return (
        <QueryGate queries={[query]}>
            <ReportToolbar onExport={exportCsv} />
            <Card>
                <CardHeader
                    title={t('tabs.cashflow')}
                    description={`${range.from} → ${range.to}`}
                />
                {rows.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('cashflow.item')}</Th>
                            <Th>{t('cashflow.entries')}</Th>
                            <Th>{t('cashflow.total')}</Th>
                        </THead>
                        <TBody>
                            {section(t('cashflow.in'), income, 'text-success')}
                            {section(t('cashflow.out'), spending, 'text-danger')}
                            <tr className="bg-surface-2">
                                <Td className="font-semibold">{t('cashflow.net')}</Td>
                                <Td />
                                <Td
                                    className={`font-semibold tabular-nums ${net < 0 ? 'text-danger' : 'text-success'}`}
                                >
                                    {format.money(net)}
                                </Td>
                            </tr>
                        </TBody>
                    </Table>
                )}
            </Card>
        </QueryGate>
    );
}
