'use client';

import { useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { downloadCsv } from '@/shared/lib/csv';
import { isoDate } from '@/shared/lib/date';
import { useReceivables } from '../hooks/useReports';
import ReportToolbar from './ReportToolbar';

export default function ReceivablesReport() {
    const t = useTranslations('reports');
    const format = useFormat();
    const query = useReceivables();
    const rows = query.data ?? [];
    const totalOwed = rows.reduce((sum, row) => sum + row.owed, 0);

    const exportCsv = () =>
        downloadCsv(`receivables-${isoDate()}.csv`, [
            [
                t('receivables.name'),
                t('receivables.invoiced'),
                t('receivables.paid'),
                t('receivables.owed'),
            ],
            ...rows.map((row) => [row.name, row.invoiced, row.paid, row.owed]),
            [t('total'), '', '', totalOwed],
        ]);

    return (
        <QueryGate queries={[query]}>
            <ReportToolbar onExport={exportCsv} />
            <Card>
                <CardHeader title={t('tabs.receivables')} description={t('receivables.hint')} />
                {rows.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('receivables.name')}</Th>
                            <Th>{t('receivables.invoiced')}</Th>
                            <Th>{t('receivables.paid')}</Th>
                            <Th>{t('receivables.owed')}</Th>
                        </THead>
                        <TBody>
                            {rows.map((row) => (
                                <tr key={row.customerId}>
                                    <Td className="font-medium">{row.name}</Td>
                                    <Td className="tabular-nums">{format.money(row.invoiced)}</Td>
                                    <Td className="tabular-nums">{format.money(row.paid)}</Td>
                                    <Td className="font-semibold tabular-nums">
                                        {format.money(row.owed)}
                                    </Td>
                                </tr>
                            ))}
                            <tr className="bg-surface-2 font-semibold">
                                <Td colSpan={3}>{t('total')}</Td>
                                <Td className="tabular-nums">{format.money(totalOwed)}</Td>
                            </tr>
                        </TBody>
                    </Table>
                )}
            </Card>
        </QueryGate>
    );
}
