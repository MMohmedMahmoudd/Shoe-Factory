'use client';

import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Cog, Truck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useSettings } from '@/features/settings';
import { PageHeader, StatCard } from '@/shared/components/Card';
import { QueryGate } from '@/shared/components/States';
import { useFormat } from '@/shared/hooks/useFormat';
import { useOverview } from '../hooks/useOverview';
import ActiveBatches from './ActiveBatches';
import AlertsList from './AlertsList';
import StageChart from './StageChart';

const LINK = 'font-semibold text-accent hover:underline';

export default function OverviewPage() {
    const t = useTranslations('overview');
    const format = useFormat();
    const locale = useLocale();
    const overview = useOverview();
    const settings = useSettings();
    const data = overview.data;
    const factory = settings.data;

    return (
        <>
            <PageHeader
                title={t('title')}
                description={
                    factory
                        ? `${locale === 'ar' ? factory.factoryNameAr : factory.factoryNameEn} — ${factory.plantName}`
                        : undefined
                }
            />
            <QueryGate queries={[overview, settings]}>
                {data && factory && (
                    <>
                        <section
                            aria-label={t('kpis.label')}
                            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
                        >
                            <StatCard
                                label={t('kpis.inProduction')}
                                value={format.number(
                                    data.batches.reduce((sum, b) => sum + b.totalPairs, 0),
                                )}
                                icon={<Cog className="size-4" aria-hidden />}
                                hint={
                                    <Link href="/production" className={LINK}>
                                        {t('kpis.activeBatches', { count: data.batches.length })}
                                    </Link>
                                }
                            />
                            <StatCard
                                label={t('kpis.completedToday')}
                                value={format.number(data.completedToday)}
                                icon={<CheckCircle2 className="size-4" aria-hidden />}
                                hint={t('kpis.target', {
                                    target: format.number(factory.dailyTargetPairs),
                                })}
                            />
                            <StatCard
                                label={t('kpis.lowStock')}
                                value={format.number(data.lowStock.length)}
                                icon={<AlertTriangle className="size-4" aria-hidden />}
                                hint={
                                    <Link href="/materials" className={LINK}>
                                        {t('kpis.viewMaterials')}
                                    </Link>
                                }
                            />
                            <StatCard
                                label={t('kpis.openOrders')}
                                value={format.number(data.openOrderCount)}
                                icon={<Truck className="size-4" aria-hidden />}
                                hint={
                                    <Link href="/wholesale-orders" className={LINK}>
                                        {t('kpis.orderValue', {
                                            value: format.money(data.openOrderValue),
                                        })}
                                    </Link>
                                }
                            />
                        </section>
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            <StageChart days={data.days} />
                            <AlertsList overview={data} stageDelayDays={factory.stageDelayDays} />
                        </div>
                        <ActiveBatches batches={data.batches} />
                    </>
                )}
            </QueryGate>
        </>
    );
}
