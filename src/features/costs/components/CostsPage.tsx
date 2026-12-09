'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { PageHeader } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/Controls';
import ModelCostsView from './ModelCostsView';
import SuppliersView from './SuppliersView';

const VIEWS = ['models', 'suppliers'] as const;
type View = (typeof VIEWS)[number];

export default function CostsPage() {
    const t = useTranslations('costs');
    const canView = useCan('accountant');
    const [view, setView] = useState<View>('models');

    if (!canView) {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
                <Lock className="size-6 text-subtle" aria-hidden />
                <p className="text-sm text-muted">{t('noAccess')}</p>
            </div>
        );
    }

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <SegmentedControl
                    label={t('viewLabel')}
                    value={view}
                    onChange={setView}
                    options={VIEWS.map((value) => ({ value, label: t(`views.${value}`) }))}
                />
            </PageHeader>
            {view === 'models' ? <ModelCostsView /> : <SuppliersView />}
        </>
    );
}
