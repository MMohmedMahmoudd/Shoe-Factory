'use client';

import { useTranslations } from 'next-intl';
import { Card } from '@/shared/components/Card';
import { QueryGate, EmptyState } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { cn } from '@/shared/lib/utils';
import { useModelCosts } from '../hooks/useCosts';

export default function ModelCostsView() {
    const t = useTranslations('costs');
    const format = useFormat();
    const query = useModelCosts();
    const rows = query.data ?? [];

    return (
        <QueryGate queries={[query]}>
            <Card>
                {rows.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('models.code')}</Th>
                            <Th>{t('models.name')}</Th>
                            <Th>{t('models.materials')}</Th>
                            <Th>{t('models.labour')}</Th>
                            <Th>{t('models.total')}</Th>
                            <Th>{t('models.price')}</Th>
                            <Th>{t('models.margin')}</Th>
                            <Th>{t('models.marginPct')}</Th>
                        </THead>
                        <TBody>
                            {rows.map((row) => {
                                const pct =
                                    row.wholesalePrice > 0
                                        ? (row.margin / row.wholesalePrice) * 100
                                        : 0;
                                const tone = row.margin < 0 ? 'text-danger' : 'text-fg';
                                return (
                                    <tr key={row.modelId}>
                                        <Td dir="ltr" className="text-start font-medium">
                                            {row.code}
                                        </Td>
                                        <Td>{row.nameAr}</Td>
                                        <Td className="tabular-nums">
                                            {format.money(row.materialsCost)}
                                        </Td>
                                        <Td className="tabular-nums">
                                            {format.money(row.labourCost)}
                                        </Td>
                                        <Td className="font-semibold tabular-nums">
                                            {format.money(row.totalCost)}
                                        </Td>
                                        <Td className="tabular-nums">
                                            {format.money(row.wholesalePrice)}
                                        </Td>
                                        <Td className={cn('font-semibold tabular-nums', tone)}>
                                            {format.money(row.margin)}
                                        </Td>
                                        <Td className={cn('tabular-nums', tone)}>
                                            {format.percent(pct)}
                                        </Td>
                                    </tr>
                                );
                            })}
                        </TBody>
                    </Table>
                )}
            </Card>
            <p className="text-xs text-muted">{t('models.note')}</p>
        </QueryGate>
    );
}
