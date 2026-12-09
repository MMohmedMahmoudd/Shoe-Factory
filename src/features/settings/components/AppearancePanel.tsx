'use client';

import { useSyncExternalStore } from 'react';
import { Monitor } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, CardHeader } from '@/shared/components/Card';
import { SegmentedControl } from '@/shared/components/Controls';
import { ThemeSwatch } from '@/shared/components/Preferences';
import { THEMES } from '@/shared/config/themes';
import { useThemePrefs } from '@/shared/hooks/useThemePrefs';
import CustomThemeEditor from './CustomThemeEditor';

const noSubscription = () => () => {};

export default function AppearancePanel() {
    const t = useTranslations('settings.appearance');
    const { theme, choose, custom } = useThemePrefs();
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
                    <SegmentedControl<string>
                        label={t('theme')}
                        value={hydrated ? (theme ?? 'system') : ''}
                        onChange={choose}
                        options={[
                            ...THEMES.map(({ value, swatch }) => ({
                                value: value as string,
                                label: (
                                    <>
                                        <ThemeSwatch
                                            swatch={
                                                value === 'custom'
                                                    ? [custom.background, custom.accent]
                                                    : swatch
                                            }
                                        />
                                        {t(`themes.${value}`)}
                                    </>
                                ),
                            })),
                            {
                                value: 'system',
                                label: (
                                    <>
                                        <Monitor className="size-3.5" aria-hidden />
                                        {t('themes.system')}
                                    </>
                                ),
                            },
                        ]}
                    />
                </div>
                <CustomThemeEditor />
            </div>
        </Card>
    );
}
