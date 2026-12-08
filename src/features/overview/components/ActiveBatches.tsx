'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import { Card, CardHeader } from '@/shared/components/Card';
import { matches, SearchInput } from '@/shared/components/Controls';
import ShoeImage from '@/shared/components/ShoeImage';
import { EmptyState } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { STAGES, type ActiveBatch } from '../types/overview.types';

export default function ActiveBatches({ batches }: { batches: ActiveBatch[] }) {
    const t = useTranslations('overview');
    const format = useFormat();
    const localized = useLocalized();
    const [search, setSearch] = useUrlSearch();
    const visible = batches.filter((batch) =>
        matches(
            search,
            batch.code,
            batch.sku,
            batch.modelNameEn,
            batch.modelNameAr,
            batch.lineName,
            batch.leadName,
        ),
    );

    return (
        <Card>
            <CardHeader title={t('batches.title')}>
                <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder={t('batches.search')}
                />
            </CardHeader>
            {visible.length === 0 ? (
                <EmptyState message={t('batches.empty')} />
            ) : (
                <Table>
                    <THead>
                        <Th>{t('batches.code')}</Th>
                        <Th>{t('batches.model')}</Th>
                        <Th className="text-end">{t('batches.pairs')}</Th>
                        <Th>{t('batches.stage')}</Th>
                        <Th>{t('batches.line')}</Th>
                        <Th>{t('batches.due')}</Th>
                        <Th className="w-40">{t('batches.progress')}</Th>
                    </THead>
                    <TBody>
                        {visible.map((batch) => {
                            // Stages already finished out of the five.
                            const done = STAGES.indexOf(batch.stage);
                            const percent = (done / STAGES.length) * 100;
                            const model = localized({
                                nameEn: batch.modelNameEn,
                                nameAr: batch.modelNameAr,
                            });
                            return (
                                <tr key={batch.id} className="hover:bg-surface-2">
                                    <Td className="whitespace-nowrap">
                                        <Link
                                            href={`/production?q=${encodeURIComponent(batch.code)}`}
                                            dir="ltr"
                                            className="font-mono text-xs font-semibold text-accent"
                                        >
                                            {batch.code}
                                        </Link>{' '}
                                        {batch.isUrgent && (
                                            <Badge tone="danger">{t('batches.urgent')}</Badge>
                                        )}
                                    </Td>
                                    <Td>
                                        <div className="flex min-w-48 items-center gap-2.5">
                                            <ShoeImage src={batch.imageUrl} alt={model} />
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">{model}</p>
                                                <p className="text-xs text-muted">
                                                    <span dir="ltr">{batch.sku}</span> •{' '}
                                                    {localized({
                                                        nameEn: batch.colorwayNameEn,
                                                        nameAr: batch.colorwayNameAr,
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    </Td>
                                    <Td className="text-end tabular-nums">
                                        {format.number(batch.totalPairs)}
                                    </Td>
                                    <Td>
                                        <Badge tone="info">{t(`stages.${batch.stage}`)}</Badge>
                                    </Td>
                                    <Td className="whitespace-nowrap">{batch.lineName}</Td>
                                    <Td className="whitespace-nowrap">
                                        {batch.isOverdue ? (
                                            <Badge tone="danger">
                                                {format.date(batch.dueDate)}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-muted">
                                                {format.date(batch.dueDate)}
                                            </span>
                                        )}
                                    </Td>
                                    <Td>
                                        <div className="flex items-center gap-2">
                                            <div
                                                role="progressbar"
                                                aria-valuenow={percent}
                                                aria-valuemin={0}
                                                aria-valuemax={100}
                                                aria-label={batch.code}
                                                className="h-2 min-w-20 flex-1 overflow-hidden rounded-full bg-surface-2"
                                            >
                                                <div
                                                    style={{ width: `${percent}%` }}
                                                    className="h-full rounded-full bg-primary"
                                                />
                                            </div>
                                            <span className="font-mono text-xs">
                                                {format.percent(percent)}
                                            </span>
                                        </div>
                                    </Td>
                                </tr>
                            );
                        })}
                    </TBody>
                </Table>
            )}
        </Card>
    );
}
