'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { Card, PageHeader } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/Controls';
import Field, { Input } from '@/shared/components/Field';
import { isoDate } from '@/shared/lib/date';
import { PRESETS, presetRange, type Preset } from '../services/reports.service';
import type { DateRange } from '../types/reports.types';
import AccountsReport from './AccountsReport';
import CashflowReport from './CashflowReport';
import ReceivablesReport from './ReceivablesReport';
import SuppliersReport from './SuppliersReport';

const TABS = ['accounts', 'cashflow', 'receivables', 'suppliers'] as const;
type Tab = (typeof TABS)[number];

export default function ReportsPage() {
    const t = useTranslations('reports');
    const canView = useCan('accountant');
    const [tab, setTab] = useState<Tab>('accounts');
    const [range, setRange] = useState<DateRange>(() => presetRange('thisMonth'));

    if (!canView) {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
                <Lock className="size-6 text-subtle" aria-hidden />
                <p className="text-sm text-muted">{t('noAccess')}</p>
            </div>
        );
    }

    const usesRange = tab === 'accounts' || tab === 'cashflow';
    const setFrom = (from: string) =>
        from && setRange((r) => ({ from, to: r.to < from ? from : r.to }));
    const setTo = (to: string) => to && setRange((r) => ({ from: r.from > to ? to : r.from, to }));

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <SegmentedControl
                    label={t('tabLabel')}
                    value={tab}
                    onChange={setTab}
                    options={TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
                />
            </PageHeader>
            {usesRange && (
                <Card className="no-print flex flex-wrap items-end gap-3 p-3">
                    <Field label={t('from')}>
                        <Input
                            type="date"
                            value={range.from}
                            max={isoDate()}
                            onChange={(e) => setFrom(e.target.value)}
                            className="h-9"
                        />
                    </Field>
                    <Field label={t('to')}>
                        <Input
                            type="date"
                            value={range.to}
                            max={isoDate()}
                            onChange={(e) => setTo(e.target.value)}
                            className="h-9"
                        />
                    </Field>
                    <SegmentedControl<Preset>
                        label={t('presetLabel')}
                        value={'' as Preset}
                        onChange={(preset) => setRange(presetRange(preset))}
                        options={PRESETS.map((value) => ({ value, label: t(`presets.${value}`) }))}
                    />
                </Card>
            )}
            {tab === 'accounts' && <AccountsReport range={range} />}
            {tab === 'cashflow' && <CashflowReport range={range} />}
            {tab === 'receivables' && <ReceivablesReport />}
            {tab === 'suppliers' && <SuppliersReport />}
        </>
    );
}
