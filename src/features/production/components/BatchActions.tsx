'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Button, { buttonClass } from '@/shared/components/Button';
import { useAction } from '@/shared/hooks/useAction';
import { advanceBatch } from '../services/production.service';
import type { Batch } from '../types/production.types';
import { BATCHES } from '@/shared/lib/queries';

export type BatchHandlers = {
    onDetails: (batch: Batch) => void;
    onComplete: (batch: Batch) => void;
};

export default function BatchActions({
    batch,
    onDetails,
    onComplete,
}: BatchHandlers & { batch: Batch }) {
    const t = useTranslations('production.actions');
    const canProduce = useCan('production');
    const canComplete = useCan('production', 'warehouse');
    const canInspect = useCan('quality');
    const advance = useAction(advanceBatch, t('advanced'), BATCHES);
    const isActive = batch.status === 'active';
    const isFinal = batch.stage === 'finishing';

    return (
        <div className="flex flex-wrap items-center justify-end gap-1.5">
            <Button variant="ghost" size="sm" onClick={() => onDetails(batch)}>
                {t('details')}
            </Button>
            {isActive && !isFinal && canProduce && (
                <Button
                    variant="secondary"
                    size="sm"
                    isLoading={advance.isPending}
                    onClick={() => advance.mutate(batch.id)}
                >
                    {t('advance')}
                </Button>
            )}
            {isActive && isFinal && canInspect && (
                <Link
                    href={`/quality-control?batch=${batch.id}`}
                    className={buttonClass('secondary', 'sm')}
                >
                    {t('logQc')}
                </Link>
            )}
            {isActive && isFinal && canComplete && (
                <Button size="sm" onClick={() => onComplete(batch)}>
                    {t('complete')}
                </Button>
            )}
        </div>
    );
}
