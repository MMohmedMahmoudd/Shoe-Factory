'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState } from '@/shared/components/States';
import { useFormat } from '@/shared/hooks/useFormat';
import { cn } from '@/shared/lib/utils';
import { STAGES, type DayOutput, type Stage } from '../types/overview.types';

// Categorical series colours, each with its own step for the dark surface.
const COLORS: Record<Stage, string> = {
    cutting: 'bg-[#2a78d6] dark:bg-[#3987e5]',
    stitching: 'bg-[#eb6834] dark:bg-[#d95926]',
    lasting: 'bg-[#1baf7a] dark:bg-[#199e70]',
    sole_attaching: 'bg-[#eda100] dark:bg-[#c98500]',
    finishing: 'bg-[#e87ba4] dark:bg-[#d55181]',
};

/** Rounds the axis maximum up to 1, 2, 4 or 5 times a power of ten. */
function niceMax(value: number): number {
    if (value <= 0) return 4;
    const power = 10 ** Math.floor(Math.log10(value));
    const step = [1, 2, 4, 5, 10].find((n) => n * power >= value) ?? 10;
    return step * power;
}

export default function StageChart({ days }: { days: DayOutput[] }) {
    const t = useTranslations('overview');
    const format = useFormat();
    const locale = useLocale();
    const dayName = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
        weekday: 'short',
        day: 'numeric',
    });
    const max = niceMax(Math.max(...days.map((day) => day.total)));
    const ticks = [1, 0.75, 0.5, 0.25, 0].map((share) => max * share);
    const hasData = days.some((day) => day.total > 0);

    return (
        <Card className="flex flex-col lg:col-span-2">
            <CardHeader title={t('chart.title')} description={t('chart.description')}>
                <ul className="flex flex-wrap gap-3">
                    {STAGES.map((stage) => (
                        <li key={stage} className="flex items-center gap-1.5 text-xs text-muted">
                            <span
                                className={cn('size-2.5 rounded-sm', COLORS[stage])}
                                aria-hidden
                            />
                            {t(`stages.${stage}`)}
                        </li>
                    ))}
                </ul>
            </CardHeader>
            {!hasData ? (
                <EmptyState message={t('chart.empty')} />
            ) : (
                <div className="flex gap-3 px-5 pt-8 pb-4" aria-hidden>
                    <div className="flex h-52 flex-col justify-between text-end font-mono text-[11px] text-subtle">
                        {ticks.map((tick) => (
                            <span key={tick} className="h-0 -translate-y-2">
                                {format.number(tick)}
                            </span>
                        ))}
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="relative h-52">
                            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                                {ticks.map((tick) => (
                                    <span key={tick} className="h-0 border-t border-line" />
                                ))}
                            </div>
                            <div className="relative flex h-full items-end justify-around gap-2">
                                {days.map((day) => (
                                    <div
                                        key={day.date}
                                        className="group relative flex h-full w-full max-w-12 flex-col-reverse gap-0.5"
                                    >
                                        {STAGES.filter((stage) => day.stages[stage] > 0).map(
                                            (stage) => (
                                                <div
                                                    key={stage}
                                                    title={`${t(`stages.${stage}`)}: ${format.number(day.stages[stage])}`}
                                                    style={{
                                                        height: `${(day.stages[stage] / max) * 100}%`,
                                                    }}
                                                    className={cn(
                                                        'w-full shrink last:rounded-t',
                                                        COLORS[stage],
                                                    )}
                                                />
                                            ),
                                        )}
                                        <span className="text-center font-mono text-[11px] text-muted">
                                            {format.number(day.total)}
                                        </span>
                                        <div className="pointer-events-none absolute start-1/2 top-0 z-10 hidden w-44 -translate-x-1/2 rounded-md border border-line bg-surface p-2 text-[11px] shadow-lg group-hover:block rtl:translate-x-1/2">
                                            <p className="mb-1 font-semibold">
                                                {format.date(day.date)}
                                            </p>
                                            {STAGES.map((stage) => (
                                                <p
                                                    key={stage}
                                                    className="flex justify-between gap-2 text-muted"
                                                >
                                                    <span>{t(`stages.${stage}`)}</span>
                                                    <span className="font-mono">
                                                        {format.number(day.stages[stage])}
                                                    </span>
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mt-2 flex justify-around gap-2">
                            {days.map((day) => (
                                <span
                                    key={day.date}
                                    className="w-full max-w-12 text-center text-[11px] text-muted"
                                >
                                    {dayName.format(new Date(day.date))}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            {/* The same figures for screen readers. */}
            <table className="sr-only">
                <caption>{t('chart.title')}</caption>
                <thead>
                    <tr>
                        <th>{t('chart.day')}</th>
                        {STAGES.map((stage) => (
                            <th key={stage}>{t(`stages.${stage}`)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {days.map((day) => (
                        <tr key={day.date}>
                            <th>{format.date(day.date)}</th>
                            {STAGES.map((stage) => (
                                <td key={stage}>{format.number(day.stages[stage])}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </Card>
    );
}
