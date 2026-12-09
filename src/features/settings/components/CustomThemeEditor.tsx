'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/Button';
import { SegmentedControl } from '@/shared/components/Controls';
import { useThemePrefs } from '@/shared/hooks/useThemePrefs';
import { type CustomTheme, DEFAULT_CUSTOM } from '@/shared/lib/customTheme';

const COLORS = ['background', 'surface', 'text', 'accent'] as const;

export default function CustomThemeEditor() {
    const t = useTranslations('settings.appearance');
    const { theme, choose, custom, editCustom } = useThemePrefs();
    const patch = (p: Partial<CustomTheme>) => {
        editCustom({ ...custom, ...p });
        // Editing implies wanting to see the result.
        if (theme !== 'custom') choose('custom');
    };

    return (
        <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface-2 p-4">
            <div>
                <span className="text-xs font-semibold">{t('customTitle')}</span>
                <p className="mt-1 text-xs text-muted">{t('customHint')}</p>
            </div>

            <div className="flex flex-col gap-2">
                <span className="text-xs text-muted">{t('custom.base')}</span>
                <SegmentedControl
                    label={t('custom.base')}
                    value={custom.base}
                    onChange={(base) => patch({ base })}
                    options={[
                        { value: 'light', label: t('custom.light') },
                        { value: 'dark', label: t('custom.dark') },
                    ]}
                />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {COLORS.map((key) => (
                    <label key={key} className="flex cursor-pointer flex-col gap-1.5 text-xs">
                        <span className="text-muted">{t(`custom.${key}`)}</span>
                        <input
                            type="color"
                            value={custom[key]}
                            onChange={(e) => patch({ [key]: e.target.value })}
                            className="h-10 w-full cursor-pointer rounded-md border border-line bg-transparent p-0.5"
                        />
                    </label>
                ))}
            </div>

            <label className="flex flex-col gap-1.5 text-xs">
                <span className="flex justify-between text-muted">
                    {t('custom.glass')}
                    <span dir="ltr">{custom.glass}%</span>
                </span>
                <input
                    type="range"
                    min={8}
                    max={100}
                    value={custom.glass}
                    onChange={(e) => patch({ glass: Number(e.target.value) })}
                    className="accent-(--primary)"
                />
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs">
                <input
                    type="checkbox"
                    checked={custom.sky}
                    onChange={(e) => patch({ sky: e.target.checked })}
                    className="size-4 accent-(--primary)"
                />
                {t('custom.sky')}
            </label>

            <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => choose('custom')} disabled={theme === 'custom'}>
                    {t('custom.use')}
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => patch({ ...DEFAULT_CUSTOM })}>
                    {t('custom.reset')}
                </Button>
            </div>
        </div>
    );
}
