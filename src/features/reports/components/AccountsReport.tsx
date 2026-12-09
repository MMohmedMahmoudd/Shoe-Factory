'use client';

import { useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { downloadCsv } from '@/shared/lib/csv';
import { useAccountSummary } from '../hooks/useReports';
import type { DateRange } from '../types/reports.types';
import ReportToolbar from './ReportToolbar';

export default function AccountsReport({ range }: { range: DateRange }) {
    const t = useTranslations('reports');
    const format = useFormat();
    const query = useAccountSummary(range);
    const rows = query.data ?? [];
    const sum = (pick: (row: (typeof rows)[number]) => number) =>
        rows.reduce((total, row) => total + pick(row), 0);

    const exportCsv = () =>
        downloadCsv(`accounts-${range.from}-${range.to}.csv`, [
            [
                t('accounts.name'),
                t('accounts.kind'),
                t('accounts.opening'),
                t('accounts.in'),
                t('accounts.out'),
                t('accounts.closing'),
            ],
            ...rows.map((row) => [
                row.name,
                t(`kinds.${row.kind}`),
                row.opening,
                row.totalIn,
                row.totalOut,
                row.closing,
            ]),
        ]);

    return (
        <QueryGate queries={[query]}>
            <ReportToolbar onExport={exportCsv} />
            <Card>
                <CardHeader
                    title={t('tabs.accounts')}
                    description={`${range.from} → ${range.to}`}
                />
                {rows.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('accounts.name')}</Th>
                            <Th>{t('accounts.kind')}</Th>
                            <Th>{t('accounts.opening')}</Th>
                            <Th>{t('accounts.in')}</Th>
                            <Th>{t('accounts.out')}</Th>
                            <Th>{t('accounts.closing')}</Th>
                        </THead>
                        <TBody>
                            {rows.map((row) => (
                                <tr key={row.accountId}>
                                    <Td className="font-medium">{row.name}</Td>
                                    <Td>{t(`kinds.${row.kind}`)}</Td>
                                    <Td className="tabular-nums">{format.money(row.opening)}</Td>
                                    <Td className="text-success tabular-nums">
                                        {format.money(row.totalIn)}
                                    </Td>
                                    <Td className="text-danger tabular-nums">
                                        {format.money(row.totalOut)}
                                    </Td>
                                    <Td className="font-semibold tabular-nums">
                                        {format.money(row.closing)}
                                    </Td>
                                </tr>
                            ))}
                            <tr className="bg-surface-2 font-semibold">
                                <Td colSpan={2}>{t('total')}</Td>
                                <Td className="tabular-nums">
                                    {format.money(sum((r) => r.opening))}
                                </Td>
                                <Td className="tabular-nums">
                                    {format.money(sum((r) => r.totalIn))}
                                </Td>
                                <Td className="tabular-nums">
                                    {format.money(sum((r) => r.totalOut))}
                                </Td>
                                <Td className="tabular-nums">
                                    {format.money(sum((r) => r.closing))}
                                </Td>
                            </tr>
                        </TBody>
                    </Table>
                )}
            </Card>
        </QueryGate>
    );
}
