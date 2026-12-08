'use client';

import { useTranslations } from 'next-intl';
import { Card } from '@/shared/components/Card';
import { EmptyState } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import type { Batch } from '../types/production.types';
import BatchActions, { type BatchHandlers } from './BatchActions';
import { BatchFlags, StageAge } from './BatchBadges';

export default function BatchTable({
    batches,
    delayDays,
    ...handlers
}: BatchHandlers & { batches: Batch[]; delayDays: number }) {
    const t = useTranslations('production');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();

    return (
        <Card>
            <Table>
                <THead>
                    <Th>{t('fields.batch')}</Th>
                    <Th>{t('fields.model')}</Th>
                    <Th>{t('fields.line')}</Th>
                    <Th className="text-end">{t('fields.pairs')}</Th>
                    <Th>{t('fields.stage')}</Th>
                    <Th>{t('fields.lead')}</Th>
                    <Th>{t('fields.dueDate')}</Th>
                    <Th className="text-end">{tc('actions')}</Th>
                </THead>
                <TBody>
                    {batches.map((batch) => (
                        <tr key={batch.id} className="hover:bg-surface-2">
                            <Td>
                                <p
                                    dir="ltr"
                                    className="font-mono text-xs font-semibold text-accent"
                                >
                                    {batch.code}
                                </p>
                                <BatchFlags batch={batch} />
                            </Td>
                            <Td>
                                <p className="font-semibold">
                                    {localized({
                                        nameEn: batch.modelNameEn,
                                        nameAr: batch.modelNameAr,
                                    })}
                                </p>
                                <p className="text-xs text-muted">
                                    {localized({
                                        nameEn: batch.colorwayNameEn,
                                        nameAr: batch.colorwayNameAr,
                                    })}
                                </p>
                            </Td>
                            <Td className="text-xs whitespace-nowrap">{batch.lineName}</Td>
                            <Td className="text-end tabular-nums">
                                {format.number(batch.totalPairs)}
                            </Td>
                            <Td>
                                <p className="text-xs whitespace-nowrap">
                                    {t(`stages.${batch.stage}`)}
                                </p>
                                <StageAge batch={batch} delayDays={delayDays} />
                            </Td>
                            <Td className="text-xs">{batch.leadName || '—'}</Td>
                            <Td className="text-xs whitespace-nowrap">
                                {format.date(batch.dueDate)}
                            </Td>
                            <Td>
                                <BatchActions batch={batch} {...handlers} />
                            </Td>
                        </tr>
                    ))}
                </TBody>
            </Table>
            {batches.length === 0 && <EmptyState />}
        </Card>
    );
}
