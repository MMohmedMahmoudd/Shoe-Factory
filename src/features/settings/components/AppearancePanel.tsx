'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Card, CardHeader } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/Controls';

const THEMES = [
    { value: 'light', icon: Sun },
    { value: 'dark', icon: Moon },
    { value: 'system', icon: Monitor },
] as const;

const noSubscription = () => () => {};

export default function AppearancePanel() {
    const t = useTranslations('settings.appearance');
    const { theme, setTheme } = useTheme();
    // The stored theme is only known in the browser; false during server render and hydration.
    const hydrated = useSyncExternalStore(
        noSubscription,
        () => true,
        () => false,
    );

    return (
        <Card>
            <CardHeader title={t('title')} description={t('description')} />
            <div className="flex flex-col gap-5 p-5">
                <div className="flex flex-col gap-2">
                    <span className="text-xs font-semibold">{t('theme')}</span>
                    <SegmentedControl
                        label={t('theme')}
                        value={hydrated ? (theme ?? 'system') : ''}
                        onChange={setTheme}
                        options={THEMES.map(({ value, icon: Icon }) => ({
                            value,
                            label: (
                                <>
                                    <Icon className="size-3.5" aria-hidden />
                                    {t(`themes.${value}`)}
                                </>
                            ),
                        }))}
                    />
                </div>
            </div>
        </Card>
    );
}
