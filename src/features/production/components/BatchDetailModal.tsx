'use client';

import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { useSizeLabel } from '@/shared/hooks/useSizeLabel';
import Badge, { type Tone } from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import Modal from '@/shared/components/Modal';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import type { Batch, QcStatus } from '../types/production.types';

const QC_TONES: Record<QcStatus, Tone> = { passed: 'success', hold: 'warning', rejected: 'danger' };

export default function BatchDetailModal({
    batch,
    onClose,
    onCancelBatch,
}: {
    batch: Batch;
    onClose: () => void;
    onCancelBatch: (batch: Batch) => void;
}) {
    const t = useTranslations('production');
    const sizeLabel = useSizeLabel();
    const tQuality = useTranslations('quality');
    const format = useFormat();
    const localized = useLocalized();
    const canCancel = useCan('production');

    const details = [
        [
            t('fields.colorway'),
            localized({ nameEn: batch.colorwayNameEn, nameAr: batch.colorwayNameAr }),
        ],
        [t('fields.line'), batch.lineName],
        [t('fields.stage'), t(`stages.${batch.stage}`)],
        [t('fields.status'), t(`statuses.${batch.status}`)],
        [t('fields.priority'), t(`priorities.${batch.priority}`)],
        [t('fields.lead'), batch.leadName || '—'],
        [t('fields.created'), format.date(batch.createdAt)],
        [t('fields.dueDate'), format.date(batch.dueDate)],
        [t('fields.completed'), format.date(batch.completedAt)],
    ];

    return (
        <Modal
            open
            onClose={onClose}
            size="lg"
            title={`${batch.code} — ${localized({ nameEn: batch.modelNameEn, nameAr: batch.modelNameAr })}`}
            description={batch.sku}
        >
            <div className="flex flex-col gap-5">
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {details.map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-[11px] font-semibold text-muted">{label}</dt>
                            <dd className="text-sm">{value}</dd>
                        </div>
                    ))}
                </dl>

                <section>
                    <h3 className="mb-2 text-xs font-semibold">
                        {t('sizeBreakdown', { total: format.number(batch.totalPairs) })}
                    </h3>
                    <ul dir="ltr" className="grid grid-cols-4 gap-2 text-center sm:grid-cols-6">
                        {batch.sizes.map(({ size, pairs }) => (
                            <li
                                key={size}
                                className="rounded-md border border-line bg-surface-2 p-2"
                            >
                                <span className="block text-[11px] text-muted">
                                    {sizeLabel(size)}
                                </span>
                                <span className="font-mono text-sm">{format.number(pairs)}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section>
                    <h3 className="mb-2 text-xs font-semibold">{t('qcHistory')}</h3>
                    {batch.inspections.length === 0 && (
                        <p className="text-xs text-muted">{t('noInspections')}</p>
                    )}
                    <ul className="divide-y divide-line">
                        {batch.inspections.map((item) => (
                            <li
                                key={item.id}
                                className="flex flex-wrap items-center gap-3 py-2 text-xs"
                            >
                                <Badge tone={QC_TONES[item.status]}>
                                    {tQuality(`statuses.${item.status}`)}
                                </Badge>
                                <span className="font-semibold">{t(`stages.${item.stage}`)}</span>
                                <span className="text-muted">
                                    {tQuality('defectsOfInspected', {
                                        defects: format.number(item.defectivePairs),
                                        inspected: format.number(item.inspectedPairs),
                                    })}
                                    {item.action !== 'none' &&
                                        ` • ${tQuality(`actions.${item.action}`)}`}
                                </span>
                                <span className="ms-auto text-muted">
                                    {item.inspectorName} • {format.dateTime(item.createdAt)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>

                {batch.status === 'active' && canCancel && (
                    <div className="flex justify-end border-t border-line pt-4">
                        <Button variant="danger" size="sm" onClick={() => onCancelBatch(batch)}>
                            {t('actions.cancelBatch')}
                        </Button>
                    </div>
                )}
            </div>
        </Modal>
    );
}
