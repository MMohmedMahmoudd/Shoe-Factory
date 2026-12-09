'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

export const iconButtonClass =
    'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-muted shadow-(--shadow-card) transition-colors hover:bg-surface-2 hover:text-fg';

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
