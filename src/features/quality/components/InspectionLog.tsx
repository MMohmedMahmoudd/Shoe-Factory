'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { matches, SearchInput } from '@/shared/components/Controls';
import { EmptyState } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { downloadCsv } from '@/shared/lib/csv';
import { isoDate } from '@/shared/lib/date';
import type { Inspection } from '../types/quality.types';
import { QC_TONES } from './qcTones';

export default function InspectionLog({ inspections }: { inspections: Inspection[] }) {
    const t = useTranslations('quality');
    const tc = useTranslations('common');
    const tStage = useTranslations('production.stages');
    const format = useFormat();
    const localized = useLocalized();
    const [search, setSearch] = useState('');

    const modelName = (item: Inspection) =>
        localized({ nameEn: item.modelNameEn, nameAr: item.modelNameAr });
    const breakdown = (item: Inspection) =>
        item.defects
            .map((defect) => `${t(`defectTypes.${defect.type}`)}: ${format.number(defect.count)}`)
            .join('، ');
    const visible = inspections.filter((item) =>
        matches(search, item.batchCode, item.modelNameEn, item.modelNameAr, item.inspectorName),
    );

    const exportCsv = () =>
        downloadCsv(`qc-inspections-${isoDate()}.csv`, [
            [
                t('fields.time'),
                t('fields.batch'),
                t('fields.model'),
                t('fields.stage'),
                t('fields.inspector'),
                t('fields.inspected'),
                t('defects'),
                t('fields.breakdown'),
                t('fields.action'),
                tc('status'),
                t('fields.note'),
            ],
            ...visible.map((item) => [
                format.dateTime(item.createdAt),
                item.batchCode,
                modelName(item),
                tStage(item.stage),
                item.inspectorName,
                item.inspectedPairs,
                item.defectivePairs,
                breakdown(item),
                t(`actions.${item.action}`),
                t(`statuses.${item.status}`),
                item.note,
            ]),
        ]);

    return (
        <Card className="min-w-0">
            <CardHeader title={t('logTitle')}>
                <div className="flex flex-wrap items-center gap-2">
                    <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={exportCsv}
                        disabled={!visible.length}
                    >
                        <Download className="size-4" aria-hidden />
                        {tc('export')}
                    </Button>
                </div>
            </CardHeader>
            <Table>
                <THead>
                    <Th>{t('fields.time')}</Th>
                    <Th>{t('fields.batch')}</Th>
                    <Th>{t('fields.stage')}</Th>
                    <Th className="text-end">{t('fields.inspected')}</Th>
                    <Th>{t('defects')}</Th>
                    <Th>{t('fields.action')}</Th>
                    <Th>{tc('status')}</Th>
                </THead>
                <TBody>
                    {visible.map((item) => (
                        <tr key={item.id} className="hover:bg-surface-2">
                            <Td className="text-xs whitespace-nowrap text-muted">
                                {format.dateTime(item.createdAt)}
                                <p>{item.inspectorName}</p>
                            </Td>
                            <Td>
                                <p
                                    dir="ltr"
                                    className="font-mono text-xs font-semibold text-accent"
                                >
                                    {item.batchCode}
                                </p>
                                <p className="text-xs">{modelName(item)}</p>
                            </Td>
                            <Td className="text-xs">{tStage(item.stage)}</Td>
                            <Td className="text-end tabular-nums">
                                {format.number(item.inspectedPairs)}
                            </Td>
                            <Td className="text-xs">
                                <span className="font-semibold tabular-nums">
                                    {format.number(item.defectivePairs)}
                                </span>
                                <p className="text-muted">{breakdown(item)}</p>
                                {item.note && <p className="text-subtle">{item.note}</p>}
                            </Td>
                            <Td className="text-xs">{t(`actions.${item.action}`)}</Td>
                            <Td>
                                <Badge tone={QC_TONES[item.status]}>
                                    {t(`statuses.${item.status}`)}
                                </Badge>
                            </Td>
                        </tr>
                    ))}
                </TBody>
            </Table>
            {visible.length === 0 && <EmptyState />}
        </Card>
    );
}
