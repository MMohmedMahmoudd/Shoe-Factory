'use client';

import Link from 'next/link';
import { AlertTriangle, CircleCheck, Clock, Hourglass, Truck, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import type { Overview } from '../types/overview.types';

type Alert = {
    key: string;
    href: string;
    icon: LucideIcon;
    tone: string;
    title: string;
    detail: string;
};

export default function AlertsList({
    overview,
    stageDelayDays,
}: {
    overview: Overview;
    stageDelayDays: number;
}) {
    const t = useTranslations('overview');
    const tUnit = useTranslations('materials.units');
    const format = useFormat();
    const localized = useLocalized();
    const link = (path: string, code: string) => `${path}?q=${encodeURIComponent(code)}`;

    const alerts: Alert[] = [
        ...overview.batches
            .filter((batch) => batch.isOverdue)
            .map((batch) => ({
                key: `overdue-${batch.code}`,
                href: link('/production', batch.code),
                icon: Clock,
                tone: 'text-danger',
                title: t('alerts.overdueBatch', { code: batch.code }),
                detail: t('alerts.due', { date: format.date(batch.dueDate) }),
            })),
        ...overview.lateOrders.map((order) => ({
            key: `order-${order.code}`,
            href: link('/wholesale-orders', order.code),
            icon: Truck,
            tone: 'text-danger',
            title: t('alerts.lateOrder', { code: order.code }),
            detail: `${order.customer} • ${t('alerts.due', { date: format.date(order.deliveryDate) })}`,
        })),
        ...overview.batches
            .filter((batch) => batch.daysInStage > stageDelayDays)
            .map((batch) => ({
                key: `stuck-${batch.code}`,
                href: link('/production', batch.code),
                icon: Hourglass,
                tone: 'text-warning',
                title: t('alerts.stuckBatch', { code: batch.code }),
                detail: t('alerts.stuckDetail', {
                    days: format.number(Math.round(batch.daysInStage * 10) / 10),
                    stage: t(`stages.${batch.stage}`),
                }),
            })),
        ...overview.lowStock.map((material) => ({
            key: `stock-${material.code}`,
            href: link('/materials', material.code),
            icon: AlertTriangle,
            tone: 'text-warning',
            title: localized(material),
            detail: t('alerts.stockLeft', {
                stock: format.number(material.stock),
                min: format.number(material.reorderLevel),
                unit: tUnit(material.unit),
            }),
        })),
    ];

    return (
        <Card className="flex flex-col">
            <CardHeader title={t('alerts.title')}>
                <span className="text-xs text-muted">{format.number(alerts.length)}</span>
            </CardHeader>
            {alerts.length === 0 ? (
                <p className="flex flex-col items-center gap-2 px-4 py-10 text-sm text-muted">
                    <CircleCheck className="size-6 text-success" aria-hidden />
                    {t('alerts.none')}
                </p>
            ) : (
                <ul className="max-h-80 divide-y divide-line overflow-y-auto">
                    {alerts.map(({ key, href, icon: Icon, tone, title, detail }) => (
                        <li key={key}>
                            <Link href={href} className="flex gap-2.5 px-4 py-3 hover:bg-surface-2">
                                <Icon className={`mt-0.5 size-4 shrink-0 ${tone}`} aria-hidden />
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold">
                                        {title}
                                    </span>
                                    <span className="block text-xs text-muted">{detail}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
