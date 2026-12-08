'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCan, useSession } from '@/features/auth';
import { PageHeader } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/Controls';
import { QueryGate } from '@/shared/components/States';
import { useSettings } from '../hooks/useSettings';
import AppearancePanel from './AppearancePanel';
import FactoryForm from './FactoryForm';
import LinesPanel from './LinesPanel';
import UsersPanel from './UsersPanel';

type Tab = 'factory' | 'lines' | 'users' | 'appearance';

export default function SettingsPage() {
    const t = useTranslations('settings');
    const canEdit = useCan();
    const isAdmin = useSession().data?.role === 'admin';
    const settings = useSettings();
    const [tab, setTab] = useState<Tab>('factory');
    const tabs: Tab[] = isAdmin
        ? ['factory', 'lines', 'users', 'appearance']
        : ['factory', 'lines', 'appearance'];

    return (
        <>
            <PageHeader title={t('title')} description={t('description')} />
            <SegmentedControl
                label={t('title')}
                value={tab}
                onChange={setTab}
                options={tabs.map((value) => ({ value, label: t(`tabs.${value}`) }))}
            />
            {tab === 'factory' && (
                <QueryGate queries={[settings]}>
                    {settings.data && <FactoryForm settings={settings.data} canEdit={canEdit} />}
                </QueryGate>
            )}
            {tab === 'lines' && <LinesPanel />}
            {tab === 'users' && isAdmin && <UsersPanel />}
            {tab === 'appearance' && <AppearancePanel />}
        </>
    );
}
