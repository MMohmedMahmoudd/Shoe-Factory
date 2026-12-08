'use client';

import { Languages, Moon, Sun } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useSetLocale } from '@/shared/hooks/useSetLocale';

export const iconButtonClass =
    'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-md border border-line bg-surface text-muted transition-colors hover:bg-surface-2 hover:text-fg';

export function ThemeToggle() {
    const t = useTranslations('dashboard');
    const { resolvedTheme, setTheme } = useTheme();

    // Both icons are rendered and CSS picks one, so server and client markup always match.
    return (
        <button
            type="button"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label={t('toggleTheme')}
            title={t('toggleTheme')}
            className={iconButtonClass}
        >
            <Sun className="size-4 dark:hidden" />
            <Moon className="hidden size-4 dark:block" />
        </button>
    );
}

export function LocaleToggle() {
    const t = useTranslations('dashboard');
    const locale = useLocale();
    const setLocale = useSetLocale();

    return (
        <button
            type="button"
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            aria-label={t('switchLanguage')}
            title={t('switchLanguage')}
            className={`${iconButtonClass} flex w-auto items-center gap-1.5 px-2.5 text-xs font-semibold`}
        >
            <Languages className="size-4" />
            <span>{locale === 'ar' ? 'EN' : 'ع'}</span>
        </button>
    );
}
