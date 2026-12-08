'use client';

import { useTranslations } from 'next-intl';
import ShoeImage from '@/shared/components/ShoeImage';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { STAGES, type Batch } from '../types/production.types';
import BatchActions, { type BatchHandlers } from './BatchActions';
import { BatchFlags, StageAge } from './BatchBadges';

export default function KanbanBoard({
    batches,
    delayDays,
    ...handlers
}: BatchHandlers & { batches: Batch[]; delayDays: number }) {
    const t = useTranslations('production');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();

    return (
        <div className="w-full overflow-x-auto pb-2">
            <div className="flex min-w-max items-start gap-4">
                {STAGES.map((stage, index) => {
                    const cards = batches.filter((batch) => batch.stage === stage);
                    return (
                        <section
                            key={stage}
                            aria-label={t(`stages.${stage}`)}
                            className="flex w-72 shrink-0 flex-col gap-3 rounded-lg border border-line bg-surface-2 p-3"
                        >
                            <header className="flex items-center justify-between gap-2 border-b border-line pb-2">
                                <h2 className="truncate text-sm font-semibold">
                                    {format.number(index + 1)}. {t(`stages.${stage}`)}
                                </h2>
                                <span className="text-xs text-muted tabular-nums">
                                    {format.number(cards.length)}
                                </span>
                            </header>
                            {cards.map((batch) => (
                                <article
                                    key={batch.id}
                                    className="flex flex-col gap-2.5 rounded-md border border-line bg-surface p-3"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span dir="ltr" className="font-mono text-xs text-accent">
                                            {batch.code}
                                        </span>
                                        <BatchFlags batch={batch} />
                                    </div>
                                    <div className="flex items-center gap-2.5">
                                        <ShoeImage src={batch.imageUrl} alt={batch.sku} />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {localized({
                                                    nameEn: batch.modelNameEn,
                                                    nameAr: batch.modelNameAr,
                                                })}
                                            </p>
                                            <p className="flex items-center gap-1.5 text-xs text-muted">
                                                <span
                                                    className="size-2.5 shrink-0 rounded-full border border-line"
                                                    style={{ backgroundColor: batch.swatchHex }}
                                                />
                                                <span className="truncate">
                                                    {localized({
                                                        nameEn: batch.colorwayNameEn,
                                                        nameAr: batch.colorwayNameAr,
                                                    })}{' '}
                                                    • {batch.lineName}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-semibold tabular-nums">
                                            {tc('pairs', { count: batch.totalPairs })}
                                        </span>
                                        <StageAge batch={batch} delayDays={delayDays} />
                                    </div>
                                    <p className="truncate text-xs text-muted">
                                        {batch.leadName && `${batch.leadName} • `}
                                        {t('due', { date: format.date(batch.dueDate) })}
                                    </p>
                                    <div className="border-t border-line pt-2">
                                        <BatchActions batch={batch} {...handlers} />
                                    </div>
                                </article>
                            ))}
                            {cards.length === 0 && (
                                <p className="rounded-md border border-dashed border-line px-3 py-6 text-center text-xs text-subtle">
                                    {t('emptyStage')}
                                </p>
                            )}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
