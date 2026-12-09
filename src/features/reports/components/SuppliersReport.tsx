'use client';

import { useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { downloadCsv } from '@/shared/lib/csv';
import { isoDate } from '@/shared/lib/date';
import { useSupplierBalances } from '../hooks/useReports';
import ReportToolbar from './ReportToolbar';

export default function SuppliersReport() {
    const t = useTranslations('reports');
    const format = useFormat();
    const query = useSupplierBalances();
    const rows = query.data ?? [];
    const totalOwed = rows.reduce((sum, row) => sum + row.owed, 0);

    const exportCsv = () =>
        downloadCsv(`suppliers-${isoDate()}.csv`, [
            [
                t('suppliers.name'),
                t('suppliers.billed'),
                t('suppliers.paid'),
                t('suppliers.owed'),
                t('suppliers.oldestDue'),
            ],
            ...rows.map((row) => [row.name, row.billed, row.paid, row.owed, row.oldestDue ?? '']),
            [t('total'), '', '', totalOwed, ''],
        ]);

    return (
        <QueryGate queries={[query]}>
            <ReportToolbar onExport={exportCsv} />
            <Card>
                <CardHeader title={t('tabs.suppliers')} />
                {rows.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('suppliers.name')}</Th>
                            <Th>{t('suppliers.billed')}</Th>
                            <Th>{t('suppliers.paid')}</Th>
                            <Th>{t('suppliers.owed')}</Th>
                            <Th>{t('suppliers.oldestDue')}</Th>
                        </THead>
                        <TBody>
                            {rows.map((row) => (
                                <tr key={row.supplierId}>
                                    <Td className="font-medium">{row.name}</Td>
                                    <Td className="tabular-nums">{format.money(row.billed)}</Td>
                                    <Td className="tabular-nums">{format.money(row.paid)}</Td>
                                    <Td className="font-semibold tabular-nums">
                                        {format.money(row.owed)}
                                    </Td>
                                    <Td>{row.owed > 0 ? format.date(row.oldestDue) : '—'}</Td>
                                </tr>
                            ))}
                            <tr className="bg-surface-2 font-semibold">
                                <Td colSpan={3}>{t('total')}</Td>
                                <Td className="tabular-nums">{format.money(totalOwed)}</Td>
                                <Td />
                            </tr>
                        </TBody>
                    </Table>
                )}
            </Card>
        </QueryGate>
    );
}
