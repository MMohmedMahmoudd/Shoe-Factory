'use client';

import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import { useFormat } from '@/shared/hooks/useFormat';
import type { Batch } from '../types/production.types';

export function BatchFlags({ batch }: { batch: Batch }) {
    const t = useTranslations('production');

    return (
        <span className="flex flex-wrap items-center gap-1">
            {batch.status !== 'active' && (
                <Badge tone={batch.status === 'completed' ? 'success' : 'neutral'}>
                    {t(`statuses.${batch.status}`)}
                </Badge>
            )}
            {batch.priority === 'urgent' && <Badge tone="warning">{t('priorities.urgent')}</Badge>}
            {batch.isOverdue && <Badge tone="danger">{t('overdue')}</Badge>}
        </span>
    );
}

/** How long the batch has been waiting in its stage, against the allowed delay. */
export function StageAge({ batch, delayDays }: { batch: Batch; delayDays: number }) {
    const t = useTranslations('production');
    const format = useFormat();

    if (batch.status !== 'active') return null;

    return (
        <Badge tone={batch.daysInStage > delayDays ? 'danger' : 'neutral'}>
            {t('daysInStage', { days: format.number(Math.round(batch.daysInStage * 10) / 10) })}
        </Badge>
    );
}
