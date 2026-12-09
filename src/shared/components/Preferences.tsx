'use client';

import { useSyncExternalStore } from 'react';
import { Popover } from '@base-ui/react/popover';
import { Check, Palette } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { THEMES } from '@/shared/config/themes';
import { useThemePrefs } from '@/shared/hooks/useThemePrefs';

export const iconButtonClass =
    'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-muted shadow-(--shadow-card) transition-colors hover:bg-surface-2 hover:text-fg';

const noSubscription = () => () => {};

/** Round colour chip previewing a theme: background with an accent dot. */
export function ThemeSwatch({ swatch }: { swatch: readonly [string, string] }) {
    return (
        <span
            className="relative size-5 shrink-0 rounded-full border border-white/25"
            style={{ background: swatch[0] }}
        >
            <span
                className="absolute end-0.5 bottom-0.5 size-2 rounded-full"
                style={{ background: swatch[1] }}
            />
        </span>
    );
}

export function ThemeToggle() {
    const t = useTranslations('dashboard');
    const tt = useTranslations('settings.appearance.themes');
    const { theme, choose } = useThemePrefs();
    // The stored theme is only known in the browser; false during server render and hydration.
    const hydrated = useSyncExternalStore(
        noSubscription,
        () => true,
        () => false,
    );
    const current = hydrated ? theme : undefined;

    return (
        <Popover.Root>
            <Popover.Trigger
                aria-label={t('toggleTheme')}
                title={t('toggleTheme')}
                className={iconButtonClass}
            >
                <Palette className="size-4" />
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Positioner sideOffset={8} align="end" className="z-50">
                    <Popover.Popup className="w-48 overflow-hidden rounded-md border border-line bg-popover p-1 text-fg shadow-xl backdrop-blur-xl outline-none">
                        {THEMES.map(({ value, swatch }) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => choose(value)}
                                className="flex w-full cursor-pointer items-center gap-2.5 rounded px-2.5 py-2 text-start text-sm hover:bg-surface-2"
                            >
                                <ThemeSwatch swatch={swatch} />
                                <span className="flex-1">{tt(value)}</span>
                                {current === value && <Check className="size-4 text-primary" />}
                            </button>
                        ))}
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    );
}
