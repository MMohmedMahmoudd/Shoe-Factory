'use client';

import { useState } from 'react';
import { ClipboardCheck, RotateCcw, Target, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { useBatches } from '@/features/production';
import { useSettings } from '@/features/settings';
import { PageHeader, StatCard } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/Controls';
import { QueryGate } from '@/shared/components/States';
import { useFormat } from '@/shared/hooks/useFormat';
import { cn } from '@/shared/lib/utils';
import { useInspections } from '../hooks/useInspections';
import { PERIODS, summarize, type Period } from '../services/quality.service';
import InspectionForm from './InspectionForm';
import InspectionLog from './InspectionLog';

export default function QualityPage() {
    const t = useTranslations('quality');
    const format = useFormat();
    const canInspect = useCan('quality');
    const [period, setPeriod] = useState<Period>('today');
    const inspections = useInspections(period);
    const batches = useBatches();
    const settings = useSettings();

    const summary = summarize(inspections.data ?? []);
    const target = settings.data?.qcTargetPassRate ?? 0;
    const belowTarget = summary.passRate !== null && summary.passRate < target;

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <SegmentedControl
                    label={t('period')}
                    value={period}
                    onChange={setPeriod}
                    options={PERIODS.map((value) => ({ value, label: t(`periods.${value}`) }))}
                />
            </PageHeader>

            <QueryGate queries={[inspections, batches, settings]}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label={t('stats.passRate')}
                        value={summary.passRate === null ? '—' : format.percent(summary.passRate)}
                        icon={<Target className="size-4" aria-hidden />}
                        hint={
                            <span className={cn(belowTarget && 'font-semibold text-danger')}>
                                {t('stats.target', { target: format.percent(target) })}
                            </span>
                        }
                    />
                    <StatCard
                        label={t('stats.inspected')}
                        value={format.number(summary.inspected)}
                        icon={<ClipboardCheck className="size-4" aria-hidden />}
                    />
                    <StatCard
                        label={t('stats.rework')}
                        value={format.number(summary.rework)}
                        icon={<RotateCcw className="size-4" aria-hidden />}
                    />
                    <StatCard
                        label={t('stats.scrapped')}
                        value={format.number(summary.scrapped)}
                        icon={<Trash2 className="size-4" aria-hidden />}
                    />
                </div>

                <div
                    className={cn(
                        'grid items-start gap-5',
                        canInspect && 'xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]',
                    )}
                >
                    {canInspect && settings.data && (
                        <InspectionForm
                            batches={(batches.data ?? []).filter((b) => b.status === 'active')}
                            settings={settings.data}
                        />
                    )}
                    <InspectionLog inspections={inspections.data ?? []} />
                </div>
            </QueryGate>
        </>
    );
}
